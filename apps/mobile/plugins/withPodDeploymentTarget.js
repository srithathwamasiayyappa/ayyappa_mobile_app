const { withDangerousMod } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

/**
 * Ensures every CocoaPods target (including *_Privacy and *_resources bundles)
 * has IPHONEOS_DEPLOYMENT_TARGET >= 15.1 for Xcode 26 compatibility.
 */
module.exports = function withPodDeploymentTarget(config) {
  return withDangerousMod(config, [
    'ios',
    async (modConfig) => {
      const podfilePath = path.join(modConfig.modRequest.platformProjectRoot, 'Podfile');
      if (!fs.existsSync(podfilePath)) {
        return modConfig;
      }

      let podfile = fs.readFileSync(podfilePath, 'utf8');
      const marker = '# [withPodDeploymentTarget]';
      if (podfile.includes(marker)) {
        return modConfig;
      }

      const snippet = `
    ${marker}
    installer.pods_project.targets.each do |target|
      target.build_configurations.each do |build_config|
        current = build_config.build_settings['IPHONEOS_DEPLOYMENT_TARGET']
        if current.nil? || current.to_s.empty? || Gem::Version.new(current.to_s) < Gem::Version.new('15.1')
          build_config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '15.1'
        end
        defs = build_config.build_settings['GCC_PREPROCESSOR_DEFINITIONS'] || ['$(inherited)']
        defs = [defs] if defs.is_a?(String)
        unless defs.include?('FMT_USE_CONSTEVAL=0')
          defs << 'FMT_USE_CONSTEVAL=0'
        end
        build_config.build_settings['GCC_PREPROCESSOR_DEFINITIONS'] = defs
        if target.name == 'fmt'
          build_config.build_settings['CLANG_CXX_LANGUAGE_STANDARD'] = 'c++17'
        end
      end
    end

    Dir.glob(File.join(installer.sandbox.root, '**', 'fmt', 'base.h')).each do |fmt_base|
      next unless File.file?(fmt_base)
      fmt_content = File.read(fmt_base)
      patched = fmt_content
        .gsub(/#\s*define\s+FMT_USE_CONSTEVAL\s+1/, '#define FMT_USE_CONSTEVAL 0')
        .gsub(/#\s*define\s+FMT_CONSTEVAL\s+consteval/, '#define FMT_CONSTEVAL constexpr')
      if patched != fmt_content
        File.chmod(0644, fmt_base)
        File.write(fmt_base, patched)
      end
    end`;

      // Insert inside the existing post_install do |installer| block
      const postInstallRegex = /(post_install\s+do\s+\|installer\|[\s\S]*?)(\n\s*end\s*\nend\s*$|\n\s*end\s*$)/;
      if (postInstallRegex.test(podfile)) {
        podfile = podfile.replace(postInstallRegex, `$1${snippet}$2`);
      } else {
        podfile += `\npost_install do |installer|\n${snippet}\nend\n`;
      }

      fs.writeFileSync(podfilePath, podfile, 'utf8');
      return modConfig;
    },
  ]);
};
