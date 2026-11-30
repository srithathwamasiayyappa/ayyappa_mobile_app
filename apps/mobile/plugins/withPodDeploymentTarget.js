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
      end
    end

    fmt_base = File.join(installer.sandbox.root, 'fmt', 'include', 'fmt', 'base.h')
    if File.exist?(fmt_base)
      fmt_content = File.read(fmt_base)
      if fmt_content.include?('FMT_USE_CONSTEVAL 1')
        File.chmod(0644, fmt_base)
        File.write(fmt_base, fmt_content.gsub('# define FMT_USE_CONSTEVAL 1', '# define FMT_USE_CONSTEVAL 0').gsub('#define FMT_USE_CONSTEVAL 1', '#define FMT_USE_CONSTEVAL 0'))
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
