import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Platform,
  ActivityIndicator,
  Modal,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Circle } from 'react-native-svg';
import * as ImagePicker from 'expo-image-picker';
import { ApiService, API_BASE_URL, authorizedFetch } from '../../../services/api';
import { RegisterMandirPayload } from '../../../types';
import { ProfileScreenHeader } from '../../profile/components/ProfileHeaderAndHero';
import { AppAlertModal } from '../../../components/common/AppAlertModal';

interface Props {
  onBack: () => void;
  onSuccess: () => void;
  userId?: number;
}

const CLASSIFICATION_OPTIONS = [
  {
    id: 'MAIN_TEMPLE',
    title: 'Main Temple',
    desc: 'Primary Maha Kshetram with full sanctum and daily scheduled poojas.',
  },
  {
    id: 'SUB_TEMPLE',
    title: 'Sub Temple',
    desc: 'Branch temple or subsidiary shrine affiliated to a central trust.',
  },
  {
    id: 'MULTI_DEITY',
    title: 'Multi-Deity Temple Complex',
    desc: 'Grand religious complex featuring multiple sanctums and deities.',
  },
  {
    id: 'COMMUNITY_TEMPLE',
    title: 'Community Temple',
    desc: 'Locally organized bhajana mandiram or residential colony shrine.',
  },
  {
    id: 'HERITAGE_SHRINE',
    title: 'Heritage Shrine',
    desc: 'Ancient historic pilgrimage site or forest shrine.',
  },
];

const DEITY_OPTIONS = [
  'Lord Ayyappa',
  'Lord Shiva',
  'Lord Venkateswara',
  'Goddess Durga / Devi',
  'Lord Ganesha',
  'Lord Murugan / Subrahmanya',
  'Lord Krishna',
  'Lord Rama',
  'Lord Hanuman',
  'Other Sacred Deity',
];

const STATE_OPTIONS = [
  'Telangana',
  'Andhra Pradesh',
  'Kerala',
  'Tamil Nadu',
  'Karnataka',
  'Maharashtra',
  'Uttar Pradesh',
  'Uttarakhand',
  'Odisha',
  'Gujarat',
  'Madhya Pradesh',
  'Rajasthan',
  'West Bengal',
  'Delhi NCR',
];

export const RegisterMandirScreen: React.FC<Props> = ({ onBack, onSuccess, userId = 1 }) => {
  const [classification, setClassification] = useState('MAIN_TEMPLE');
  const [name, setName] = useState('');
  const [alternateName, setAlternateName] = useState('');
  const [primaryDeity, setPrimaryDeity] = useState('Lord Ayyappa');
  const [state, setState] = useState('Telangana');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [address, setAddress] = useState('');

  const [shortDescription, setShortDescription] = useState('');
  const [about, setAbout] = useState('');
  const [history, setHistory] = useState('');
  const [speciality, setSpeciality] = useState('');

  const [officePhone, setOfficePhone] = useState('');
  const [officialEmail, setOfficialEmail] = useState('');
  const [officialWebsite, setOfficialWebsite] = useState('');

  // Image upload & URL state
  const [imageInputMode, setImageInputMode] = useState<'URL' | 'FILE'>('URL');
  const [heroImageUrl, setHeroImageUrl] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [showClassificationDropdown, setShowClassificationDropdown] = useState(false);
  const [showDeityPicker, setShowDeityPicker] = useState(false);
  const [showStatePicker, setShowStatePicker] = useState(false);
  const [alertState, setAlertState] = useState<{
    visible: boolean;
    title: string;
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
    onConfirm?: () => void;
  }>({
    visible: false,
    title: '',
    message: '',
    type: 'info',
  });

  const showAlert = (
    title: string,
    message: string,
    type: 'success' | 'error' | 'warning' | 'info' = 'info',
    onConfirm?: () => void
  ) => {
    setAlertState({ visible: true, title, message, type, onConfirm });
  };

  const selectedClassification = CLASSIFICATION_OPTIONS.find((c) => c.id === classification) || CLASSIFICATION_OPTIONS[0];

  const handlePickImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        showAlert('Permission Required', 'Please grant photo library access to upload a temple image.', 'warning');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.7,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        setUploadingImage(true);

        try {
          if (asset.base64) {
            const mimeType = asset.mimeType || 'image/jpeg';
            const base64Data = `data:${mimeType};base64,${asset.base64}`;
            const uploadRes = await authorizedFetch(`${API_BASE_URL}/dharma-kartha/upload-image`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                image: base64Data,
                fileName: asset.fileName || 'temple_hero.jpg',
              }),
            });
            const uploadJson = await uploadRes.json();
            if (uploadJson.success && uploadJson.url) {
              const fullUrl = uploadJson.url.startsWith('http')
                ? uploadJson.url
                : `${API_BASE_URL.replace('/api/v1', '')}${uploadJson.url}`;
              setHeroImageUrl(fullUrl);
            } else {
              setHeroImageUrl(asset.uri);
            }
          } else {
            setHeroImageUrl(asset.uri);
          }
        } catch {
          setHeroImageUrl(asset.uri);
        } finally {
          setUploadingImage(false);
        }
      }
    } catch (err: any) {
      showAlert('Image Picker Error', err?.message || 'Could not select image.', 'error');
      setUploadingImage(false);
    }
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      showAlert('Required Field', 'Please enter the Temple Name.', 'warning');
      return;
    }
    if (!city.trim()) {
      showAlert('Required Field', 'Please enter City / Town.', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const payload: RegisterMandirPayload = {
        classification,
        name: name.trim(),
        alternateName: alternateName.trim() || undefined,
        primaryDeity,
        state,
        city: city.trim(),
        district: district.trim() || undefined,
        address: address.trim(),
        shortDescription: shortDescription.trim() || undefined,
        about: about.trim() || undefined,
        history: history.trim() || undefined,
        speciality: speciality.trim() || undefined,
        officePhone: officePhone.trim() || undefined,
        officialEmail: officialEmail.trim() || undefined,
        officialWebsite: officialWebsite.trim() || undefined,
        heroImageUrl: heroImageUrl.trim() || undefined,
      };

      await ApiService.registerMandir(payload, userId);
      showAlert(
        'Registration Submitted',
        'Temple registration submitted successfully. It is now being verified by our team.',
        'success',
        onSuccess
      );
    } catch (err: any) {
      showAlert('Submission Error', err?.message || 'Could not register temple. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0C251E" translucent={false} />
      <ProfileScreenHeader title="Register a Holy Mandir" onBack={onBack} />

      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
        {/* Sacred Gopuram Hero Banner */}
        <LinearGradient
          colors={['#0F352A', '#184A3C', '#0C2820']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroBannerCard}
        >
          <View style={styles.heroBannerTopRow}>
            <View style={styles.mandirIconBox}>
              <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
                <Path d="M12 2 L14 6 H10 Z" fill="#F5CF78" />
                <Path d="M8 6 H16 L18 10 H6 Z" fill="#DFA62E" />
                <Path d="M5 10 H19 L21 14 H3 Z" fill="#C8902B" />
                <Path d="M4 14 H20 V21 H4 Z" stroke="#F5CF78" strokeWidth={1.5} />
                <Path d="M9 16 H15 V21 H9 Z" fill="#0C251E" />
                <Circle cx="12" cy="18.5" r="1.5" fill="#F5CF78" />
              </Svg>
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.heroPill}>
                <Text style={styles.heroPillText}>✦ DHARMA KARTHA DIRECTORY ✦</Text>
              </View>
              <Text style={styles.heroMainHeading}>Register a Holy Mandir</Text>
            </View>
          </View>
          <Text style={styles.heroSubHeading}>
            Submit temple details, sanctum heritage, and official contact information for Super Admin verification.
          </Text>
        </LinearGradient>

        {/* Section 1: Temple Identity & Classification */}
        <View style={styles.formCard}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionStepBadge}>
              <Text style={styles.sectionStepText}>01</Text>
            </View>
            <Text style={styles.sectionTitle}>Temple Identity &amp; Classification</Text>
          </View>

          <Text style={styles.fieldLabel}>Temple Classification / Type *</Text>
          <Text style={styles.fieldHint}>
            Select whether this is a Main Temple, Sub Temple, Multi-Deity Complex, Community Temple, or Heritage Shrine.
          </Text>

          {/* Clean Classification Trigger (Opens Modal Picker) */}
          <View style={styles.classificationDropdownContainer}>
            <TouchableOpacity
              style={styles.classificationDropdownTrigger}
              activeOpacity={0.8}
              onPress={() => setShowClassificationDropdown(true)}
            >
              <View style={styles.dropdownSelectedWrap}>
                <View style={styles.classificationIconCircle}>
                  <Text style={styles.dropdownTempleIcon}>🛕</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.dropdownSelectedTitle} numberOfLines={1}>
                    {selectedClassification.title}
                  </Text>
                  <Text style={styles.dropdownSelectedDesc} numberOfLines={2}>
                    {selectedClassification.desc}
                  </Text>
                </View>
              </View>
              <View style={styles.changePill}>
                <Text style={styles.changePillText}>Change</Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Temple Name */}
          <Text style={styles.fieldLabel}>Temple Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Sri Ayyappa Swamy Temple"
            placeholderTextColor="#889A92"
            value={name}
            onChangeText={setName}
          />

          {/* Alternate / Local Name */}
          <Text style={styles.fieldLabel}>Alternate / Local Name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Hill Shrine Mandir"
            placeholderTextColor="#889A92"
            value={alternateName}
            onChangeText={setAlternateName}
          />

          {/* Deity and State Row */}
          <View style={styles.row}>
            <View style={styles.halfCol}>
              <Text style={styles.fieldLabel}>Primary Presiding Deity *</Text>
              <TouchableOpacity style={styles.dropdownTrigger} onPress={() => setShowDeityPicker(true)}>
                <Text style={styles.dropdownText} numberOfLines={1}>{primaryDeity}</Text>
                <Text style={styles.dropdownArrow}>▼</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.halfCol}>
              <Text style={styles.fieldLabel}>State *</Text>
              <TouchableOpacity style={styles.dropdownTrigger} onPress={() => setShowStatePicker(true)}>
                <Text style={styles.dropdownText} numberOfLines={1}>{state}</Text>
                <Text style={styles.dropdownArrow}>▼</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* City and District Row */}
          <View style={styles.row}>
            <View style={styles.halfCol}>
              <Text style={styles.fieldLabel}>City / Town *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Hyderabad"
                placeholderTextColor="#889A92"
                value={city}
                onChangeText={setCity}
              />
            </View>

            <View style={styles.halfCol}>
              <Text style={styles.fieldLabel}>District</Text>
              <TextInput
                style={styles.input}
                placeholder="District name"
                placeholderTextColor="#889A92"
                value={district}
                onChangeText={setDistrict}
              />
            </View>
          </View>

          {/* Full Temple Address */}
          <Text style={styles.fieldLabel}>Full Temple Address & Landmarks</Text>
          <TextInput
            style={[styles.input, styles.textAreaSmall]}
            placeholder="Door number, Street, Near landmark, Pincode"
            placeholderTextColor="#889A92"
            multiline
            numberOfLines={2}
            value={address}
            onChangeText={setAddress}
          />
        </View>

        {/* Section 2: Sacred Heritage & Details */}
        <View style={styles.formCard}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionStepBadge}>
              <Text style={styles.sectionStepText}>02</Text>
            </View>
            <Text style={styles.sectionTitle}>Sacred Heritage &amp; Details</Text>
          </View>

          <Text style={styles.fieldLabel}>One-line Devotional Summary</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Ancient hill shrine venerated for 41-day Mandala vratham and divine tranquility."
            placeholderTextColor="#889A92"
            value={shortDescription}
            onChangeText={setShortDescription}
          />

          <Text style={styles.fieldLabel}>About the Temple</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Comprehensive description of the temple sanctum, atmosphere, and traditions..."
            placeholderTextColor="#889A92"
            multiline
            numberOfLines={3}
            value={about}
            onChangeText={setAbout}
          />

          <Text style={styles.fieldLabel}>Sacred History & Origins</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Ancient historical roots, royal patronage, puranic accounts..."
            placeholderTextColor="#889A92"
            multiline
            numberOfLines={3}
            value={history}
            onChangeText={setHistory}
          />

          <Text style={styles.fieldLabel}>Spiritual Speciality & Architectural Highlights</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Distinctive features, Neyyabhishekam, holy steps, sacred teertham..."
            placeholderTextColor="#889A92"
            multiline
            numberOfLines={3}
            value={speciality}
            onChangeText={setSpeciality}
          />
        </View>

        {/* Section 3: Official Administrative Contact */}
        <View style={styles.formCard}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionStepBadge}>
              <Text style={styles.sectionStepText}>03</Text>
            </View>
            <Text style={styles.sectionTitle}>Official Administrative Contact</Text>
          </View>

          <Text style={styles.fieldLabel}>Office Phone / Helpline</Text>
          <TextInput
            style={styles.input}
            placeholder="+91 0000 000000"
            placeholderTextColor="#889A92"
            keyboardType="phone-pad"
            value={officePhone}
            onChangeText={setOfficePhone}
          />

          <Text style={styles.fieldLabel}>Official Email</Text>
          <TextInput
            style={styles.input}
            placeholder="contact@mandirtrust.org"
            placeholderTextColor="#889A92"
            keyboardType="email-address"
            autoCapitalize="none"
            value={officialEmail}
            onChangeText={setOfficialEmail}
          />

          <Text style={styles.fieldLabel}>Official Trust Website</Text>
          <TextInput
            style={styles.input}
            placeholder="https://mandirtrust.org"
            placeholderTextColor="#889A92"
            autoCapitalize="none"
            value={officialWebsite}
            onChangeText={setOfficialWebsite}
          />
        </View>

        {/* Section 4: Temple Image (URL & File Upload) */}
        <View style={styles.formCard}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionStepBadge}>
              <Text style={styles.sectionStepText}>04</Text>
            </View>
            <Text style={styles.sectionTitle}>Temple Image (URL &amp; Upload)</Text>
          </View>
          <Text style={styles.fieldHint}>
            Provide an authentic image of the temple sanctum or gopuram. Devotees will see this image in the temple directory.
          </Text>

          {/* Mode Selector Tabs: URL or File */}
          <View style={styles.imageModeRow}>
            <TouchableOpacity
              style={[styles.imageModeBtn, imageInputMode === 'URL' && styles.imageModeBtnActive]}
              onPress={() => setImageInputMode('URL')}
            >
              <Text style={[styles.imageModeBtnText, imageInputMode === 'URL' && styles.imageModeBtnTextActive]}>
                🌐 Web URL
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.imageModeBtn, imageInputMode === 'FILE' && styles.imageModeBtnActive]}
              onPress={() => setImageInputMode('FILE')}
            >
              <Text style={[styles.imageModeBtnText, imageInputMode === 'FILE' && styles.imageModeBtnTextActive]}>
                📁 Upload File
              </Text>
            </TouchableOpacity>
          </View>

          {imageInputMode === 'URL' ? (
            <View style={{ marginTop: 12 }}>
              <Text style={styles.fieldLabel}>Image Web Link (URL)</Text>
              <TextInput
                style={styles.input}
                placeholder="https://example.com/temple-photo.jpg"
                placeholderTextColor="#889A92"
                autoCapitalize="none"
                value={heroImageUrl}
                onChangeText={setHeroImageUrl}
              />
            </View>
          ) : (
            <View style={{ marginTop: 12 }}>
              <TouchableOpacity
                style={styles.filePickerBtn}
                onPress={handlePickImage}
                disabled={uploadingImage}
                activeOpacity={0.8}
              >
                {uploadingImage ? (
                  <View style={styles.filePickerInner}>
                    <ActivityIndicator size="small" color="#CAA049" />
                    <Text style={styles.filePickerBtnText}>Uploading image to server...</Text>
                  </View>
                ) : (
                  <View style={styles.filePickerInner}>
                    <Text style={styles.filePickerIcon}>📷</Text>
                    <Text style={styles.filePickerBtnText}>
                      {heroImageUrl ? 'Choose Different Photo' : 'Select Image from Device Gallery'}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          )}

          {/* Live Preview Box */}
          {heroImageUrl ? (
            <View style={styles.previewContainer}>
              <View style={styles.previewHeader}>
                <Text style={styles.previewLabel}>Selected Image Preview:</Text>
                <TouchableOpacity onPress={() => setHeroImageUrl('')}>
                  <Text style={styles.removeImageText}>✕ Remove</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.previewImgWrap}>
                <Image
                  source={{ uri: heroImageUrl }}
                  style={styles.previewImage}
                  resizeMode="cover"
                />
              </View>
            </View>
          ) : null}
        </View>

        {/* Actions Row */}
        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.cancelBtn} onPress={onBack} disabled={submitting}>
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={submitting}>
            <LinearGradient colors={['#E5B24B', '#CAA049', '#AD7F25']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.submitBtnGradient}>
              {submitting ? (
                <ActivityIndicator color="#0C251E" size="small" />
              ) : (
                <>
                  <Text style={styles.submitBtnIcon}>✓</Text>
                  <Text style={styles.submitBtnText}>Submit for Verification</Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Classification Picker Modal */}
      <Modal visible={showClassificationDropdown} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.pickerModalContent}>
            <Text style={styles.modalTitle}>Select Temple Classification</Text>
            <ScrollView style={{ maxHeight: 360 }} showsVerticalScrollIndicator={false}>
              {CLASSIFICATION_OPTIONS.map((item) => {
                const isSelected = classification === item.id;
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[
                      styles.classificationModalItem,
                      isSelected && styles.classificationModalItemActive,
                    ]}
                    activeOpacity={0.75}
                    onPress={() => {
                      setClassification(item.id);
                      setShowClassificationDropdown(false);
                    }}
                  >
                    <View style={{ flex: 1, marginRight: 10 }}>
                      <Text style={[styles.dropdownItemTitle, isSelected && styles.dropdownItemTitleActive]}>
                        {item.title}
                      </Text>
                      <Text style={[styles.dropdownItemDesc, isSelected && styles.dropdownItemDescActive]}>
                        {item.desc}
                      </Text>
                    </View>
                    {isSelected && (
                      <View style={styles.dropdownItemCheck}>
                        <Text style={styles.dropdownCheckmark}>✓</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <TouchableOpacity style={styles.modalCloseBtn} onPress={() => setShowClassificationDropdown(false)}>
              <Text style={styles.modalCloseText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Deity Picker Modal */}
      <Modal visible={showDeityPicker} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.pickerModalContent}>
            <Text style={styles.modalTitle}>Select Presiding Deity</Text>
            <ScrollView style={{ maxHeight: 300 }}>
              {DEITY_OPTIONS.map((d) => (
                <TouchableOpacity
                  key={d}
                  style={[styles.pickerItem, primaryDeity === d && styles.pickerItemActive]}
                  onPress={() => {
                    setPrimaryDeity(d);
                    setShowDeityPicker(false);
                  }}
                >
                  <Text style={[styles.pickerItemText, primaryDeity === d && styles.pickerItemTextActive]}>{d}</Text>
                  {primaryDeity === d && <Text style={{ color: '#DFA62E', fontWeight: 'bold' }}>✓</Text>}
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.modalCloseBtn} onPress={() => setShowDeityPicker(false)}>
              <Text style={styles.modalCloseText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* State Picker Modal */}
      <Modal visible={showStatePicker} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.pickerModalContent}>
            <Text style={styles.modalTitle}>Select State</Text>
            <ScrollView style={{ maxHeight: 300 }}>
              {STATE_OPTIONS.map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[styles.pickerItem, state === s && styles.pickerItemActive]}
                  onPress={() => {
                    setState(s);
                    setShowStatePicker(false);
                  }}
                >
                  <Text style={[styles.pickerItemText, state === s && styles.pickerItemTextActive]}>{s}</Text>
                  {state === s && <Text style={{ color: '#DFA62E', fontWeight: 'bold' }}>✓</Text>}
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.modalCloseBtn} onPress={() => setShowStatePicker(false)}>
              <Text style={styles.modalCloseText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <AppAlertModal
        visible={alertState.visible}
        title={alertState.title}
        message={alertState.message}
        type={alertState.type}
        onClose={() => setAlertState((prev) => ({ ...prev, visible: false }))}
        actions={[
          {
            label: 'OK',
            variant: 'primary',
            onPress: alertState.onConfirm,
          },
        ]}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F9F7F2',
  },
  headerBar: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EBE5D8',
    backgroundColor: '#FFFDF9',
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backBtnText: {
    fontSize: 14,
    color: '#0C251E',
    fontWeight: '700',
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  titleSection: {
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 8,
  },
  mandirIconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#0C251E',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#DFA62E',
  },
  mainHeading: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0C251E',
    textAlign: 'center',
    marginBottom: 8,
  },
  subHeading: {
    fontSize: 17,
    fontWeight: '800',
    color: '#55665D',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 12,
  },
  formCard: {
    backgroundColor: '#FFFDF9',
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1.2,
    borderColor: '#E6D2A6',
    ...Platform.select({
      ios: { shadowColor: '#173D32', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.06, shadowRadius: 6 },
      android: { elevation: 2 },
    }),
  },
  heroBannerCard: {
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1.2,
    borderColor: 'rgba(223, 166, 46, 0.45)',
  },
  heroBannerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  heroPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(223, 166, 46, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(245, 207, 120, 0.45)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginBottom: 5,
  },
  heroPillText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#F5CF78',
    letterSpacing: 0.8,
  },
  heroMainHeading: {
    fontSize: 19,
    fontWeight: '800',
    color: '#FFFDF8',
  },
  heroSubHeading: {
    fontSize: 12,
    fontWeight: '600',
    color: '#D5E4DD',
    lineHeight: 18,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F2E7CE',
  },
  sectionStepBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#FFF3D6',
    borderWidth: 1,
    borderColor: '#E6C77A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionStepText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#9C6B10',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0C251E',
    flex: 1,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1B3B30',
    marginBottom: 6,
    marginTop: 10,
  },
  fieldHint: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7E76',
    marginBottom: 10,
    lineHeight: 17,
  },
  classificationDropdownContainer: {
    marginBottom: 8,
  },
  classificationDropdownTrigger: {
    backgroundColor: '#FFF9EC',
    borderWidth: 1.5,
    borderColor: '#DFA62E',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  classificationIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#FFF1D1',
    borderWidth: 1,
    borderColor: '#E8C87A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  changePill: {
    backgroundColor: '#0C251E',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  changePillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#F5CF78',
  },
  classificationModalItem: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EFE6D2',
    backgroundColor: '#FFFDF8',
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  classificationModalItemActive: {
    backgroundColor: '#FFF7E4',
    borderColor: '#DFA62E',
  },
  dropdownSelectedWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    marginRight: 8,
  },
  dropdownTempleIcon: {
    fontSize: 18,
  },
  dropdownSelectedTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#0C251E',
  },
  dropdownSelectedDesc: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#5B6E66',
    marginTop: 2,
    lineHeight: 16,
  },
  dropdownItemTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0C251E',
  },
  dropdownItemTitleActive: {
    fontWeight: '800',
    color: '#9C6B10',
  },
  dropdownItemDesc: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#65776F',
    lineHeight: 16,
    marginTop: 2,
  },
  dropdownItemDescActive: {
    color: '#7B570D',
  },
  dropdownItemCheck: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFF1D1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropdownCheckmark: {
    color: '#B27F15',
    fontSize: 12,
    fontWeight: 'bold',
  },
  input: {
    backgroundColor: '#FAF8F4',
    borderWidth: 1,
    borderColor: '#DFD8C9',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0C251E',
  },
  textAreaSmall: {
    minHeight: 58,
    textAlignVertical: 'top',
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfCol: {
    flex: 1,
  },
  dropdownTrigger: {
    backgroundColor: '#FAF8F4',
    borderWidth: 1,
    borderColor: '#DFD8C9',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dropdownText: {
    fontSize: 13,
    color: '#0C251E',
    fontWeight: '500',
    flex: 1,
  },
  dropdownArrow: {
    fontSize: 12,
    color: '#66776F',
    marginLeft: 6,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
    marginBottom: 20,
  },
  cancelBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#C7BEAD',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  cancelBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#4B5C54',
  },
  submitBtn: {
    flex: 2,
    borderRadius: 12,
    overflow: 'hidden',
  },
  submitBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 8,
  },
  submitBtnIcon: {
    fontSize: 15,
    color: '#0C251E',
    fontWeight: 'bold',
  },
  submitBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0C251E',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  pickerModalContent: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFDF9',
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0C251E',
    marginBottom: 14,
    textAlign: 'center',
  },
  pickerItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0EBE1',
  },
  pickerItemActive: {
    backgroundColor: '#FFF7E6',
    borderRadius: 8,
  },
  pickerItemText: {
    fontSize: 14,
    color: '#1B3B30',
  },
  pickerItemTextActive: {
    fontWeight: '700',
    color: '#A87818',
  },
  modalCloseBtn: {
    marginTop: 14,
    backgroundColor: '#0C251E',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  modalCloseText: {
    color: '#FFFDF8',
    fontWeight: '600',
    fontSize: 14,
  },
  imageModeRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  imageModeBtn: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#E2DAD0',
    backgroundColor: '#F8F6F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageModeBtnActive: {
    borderColor: '#CAA049',
    backgroundColor: '#FFF8E8',
  },
  imageModeBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#65776F',
  },
  imageModeBtnTextActive: {
    color: '#946610',
    fontWeight: '700',
  },
  filePickerBtn: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#CAA049',
    borderRadius: 12,
    paddingVertical: 22,
    paddingHorizontal: 16,
    backgroundColor: '#FFFDF8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filePickerInner: {
    alignItems: 'center',
    gap: 8,
  },
  filePickerIcon: {
    fontSize: 28,
  },
  filePickerBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0C251E',
  },
  previewContainer: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0EBE1',
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  previewLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#1B3B30',
  },
  removeImageText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#DC2626',
  },
  previewImgWrap: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#1B3B30',
    borderWidth: 1,
    borderColor: '#E2DAD0',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
});
