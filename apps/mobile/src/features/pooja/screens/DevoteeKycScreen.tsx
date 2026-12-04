import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ApiService } from '../../../services/api';
import { DocumentPickerCard, PickedDocument } from '../components/DocumentPickerCard';
import { AppAlertModal } from '../../../components/common/AppAlertModal';

interface Props {
  templeId?: number;
  serviceId?: number;
  currentUser?: any;
  onBack: () => void;
}

export const DevoteeKycScreen: React.FC<Props> = ({
  templeId,
  serviceId,
  currentUser,
  onBack,
}) => {
  const [loading, setLoading] = useState(true);
  const [policy, setPolicy] = useState<any>(null);
  const [status, setStatus] = useState<string>('NOT_SUBMITTED');
  const [fullLegalName, setFullLegalName] = useState(currentUser?.fullName || '');
  const [city, setCity] = useState(currentUser?.city || '');
  const [stateName, setStateName] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [docType, setDocType] = useState<'PASSPORT' | 'DRIVING_LICENCE' | 'VOTER_ID'>('DRIVING_LICENCE');
  const [maskedDocNumber, setMaskedDocNumber] = useState('');
  const [identityDoc, setIdentityDoc] = useState<PickedDocument | null>(null);
  const [addressDoc, setAddressDoc] = useState<PickedDocument | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [popup, setPopup] = useState<{
    visible: boolean;
    title: string;
    message: string;
    type: 'error' | 'success' | 'info' | 'warning';
  }>({ visible: false, title: '', message: '', type: 'info' });

  const showPopup = (title: string, message: string, type: 'error' | 'success' | 'info' | 'warning' = 'error') => {
    const isAuthErr = /authentication token required|unauthorized|401/i.test(message);
    setPopup({
      visible: true,
      title: isAuthErr ? 'Sign In Required' : title,
      message: isAuthErr
        ? 'Your session is not active. Please sign in again to manage KYC verification.'
        : message,
      type: isAuthErr ? 'warning' : type,
    });
  };

  const loadKyc = useCallback(async () => {
    setLoading(true);
    try {
      const res = await ApiService.getMyKycStatus(templeId, serviceId);
      setPolicy(res?.policy || null);
      setStatus(res?.effectiveStatus || 'NOT_SUBMITTED');
      if (res?.verification?.fullLegalName) {
        setFullLegalName(res.verification.fullLegalName);
      }
    } catch (e: any) {
      showPopup('Unable to Load KYC', e?.message || 'Unable to load KYC status', 'error');
    } finally {
      setLoading(false);
    }
  }, [templeId, serviceId]);

  useEffect(() => {
    loadKyc();
  }, [loadKyc]);

  const handleSaveAndSubmit = async () => {
    if (!consentAccepted) {
      showPopup('Consent Required', 'Please read and accept the verification privacy notice.', 'warning');
      return;
    }
    if (!fullLegalName.trim()) {
      showPopup('Name Required', 'Please enter your legal name.', 'warning');
      return;
    }
    if (!identityDoc) {
      showPopup('Document Required', 'Please select or capture your Identity Proof document.', 'warning');
      return;
    }
    if (policy?.requiresAddressProof && !addressDoc) {
      showPopup('Address Proof Required', 'Selected policy requires an Address Proof document.', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      await ApiService.saveMyKycDetails({
        policyId: policy?.id || undefined,
        fullLegalName: fullLegalName.trim(),
        city: city.trim() || undefined,
        state: stateName.trim() || undefined,
        pinCode: pinCode.trim() || undefined,
        consentAccepted: true,
      });

      await ApiService.uploadMyKycDocument({
        category: 'IDENTITY_PROOF',
        docType,
        maskedDocNumber: maskedDocNumber.trim() || undefined,
        fileName: identityDoc.fileName,
        base64Data: identityDoc.base64Data,
      });

      if (addressDoc) {
        await ApiService.uploadMyKycDocument({
          category: 'ADDRESS_PROOF',
          docType: 'UTILITY_BILL',
          fileName: addressDoc.fileName,
          base64Data: addressDoc.base64Data,
        });
      }

      await ApiService.submitMyKyc(templeId, serviceId);
      showPopup('Submitted', 'Your identity verification was submitted for Super Admin review.', 'success');
      loadKyc();
    } catch (e: any) {
      showPopup('KYC Submission Failed', e?.message || 'Unable to submit KYC', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Identity Verification (KYC)</Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#C88A2E" />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.body}>
          <View style={styles.card}>
            <Text style={styles.badge}>Status: {status}</Text>
            <Text style={styles.title}>Purpose-Specific Verification</Text>
            <Text style={styles.muted}>
              {policy?.purposeDescription || 'Required only for eligible temple pooja bookings.'}
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Personal Details</Text>
            <TextInput
              style={styles.input}
              placeholder="Legal Full Name *"
              value={fullLegalName}
              onChangeText={setFullLegalName}
            />
            <TextInput style={styles.input} placeholder="City" value={city} onChangeText={setCity} />
            <TextInput style={styles.input} placeholder="State" value={stateName} onChangeText={setStateName} />
            <TextInput style={styles.input} placeholder="PIN Code" value={pinCode} onChangeText={setPinCode} />

            <Text style={styles.sectionTitle}>Identity Document Type</Text>
            <View style={{ flexDirection: 'row', gap: 6, marginBottom: 8 }}>
              {(['DRIVING_LICENCE', 'PASSPORT', 'VOTER_ID'] as const).map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[styles.chip, docType === t && styles.chipActive]}
                  onPress={() => setDocType(t)}
                >
                  <Text style={[styles.chipText, docType === t && { color: '#F5E4B8' }]}>{t}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              style={styles.input}
              placeholder="Masked Document Reference (e.g., XXXX-1234)"
              value={maskedDocNumber}
              onChangeText={setMaskedDocNumber}
            />

            <DocumentPickerCard
              label="Identity Proof (Image or PDF) *"
              value={identityDoc}
              onChange={setIdentityDoc}
            />

            {(policy?.requiresAddressProof || addressDoc) && (
              <DocumentPickerCard
                label="Address Proof (Image or PDF) *"
                value={addressDoc}
                onChange={setAddressDoc}
              />
            )}

            <TouchableOpacity style={styles.consentRow} onPress={() => setConsentAccepted((v) => !v)}>
              <Text style={styles.checkbox}>{consentAccepted ? '☑' : '☐'}</Text>
              <Text style={styles.consentText}>
                I have read the verification privacy notice and consent to purpose-limited review.
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.cta} onPress={handleSaveAndSubmit} disabled={submitting}>
              <Text style={styles.ctaText}>
                {submitting ? 'Uploading & Submitting...' : 'Submit for Verification'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}
      <AppAlertModal
        visible={popup.visible}
        title={popup.title}
        message={popup.message}
        type={popup.type}
        onClose={() => setPopup((p) => ({ ...p, visible: false }))}
      />
    </SafeAreaView>
  );
};

const ANDROID_TOP_INSET = Platform.OS === 'android' ? Math.max(StatusBar.currentHeight || 0, 36) : 0;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FBF7EE' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: ANDROID_TOP_INSET + 12,
    paddingBottom: 14,
    backgroundColor: '#112620',
    gap: 12,
  },
  backBtn: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    backgroundColor: '#1E3C33',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backText: { color: '#F5E4B8', fontWeight: '600', fontSize: 13 },
  headerTitle: { flex: 1, color: '#FFFDF7', fontSize: 16.5, fontWeight: '700' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  body: { padding: 16, gap: 12 },
  card: { backgroundColor: '#FFF', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#EADDC2' },
  badge: { fontSize: 12, fontWeight: '800', color: '#8A5600', marginBottom: 4 },
  title: { fontSize: 18, fontWeight: '700', color: '#112620' },
  muted: { fontSize: 13, color: '#4B5B54', marginTop: 4 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: '#112620', marginTop: 8, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#E5D7B8',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
    fontSize: 14,
  },
  chip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: '#EFE6D2' },
  chipActive: { backgroundColor: '#112620' },
  chipText: { fontSize: 11, fontWeight: '700', color: '#112620' },
  consentRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 10 },
  checkbox: { fontSize: 20, color: '#112620' },
  consentText: { flex: 1, fontSize: 12, color: '#3F4F48' },
  cta: { backgroundColor: '#112620', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 6 },
  ctaText: { color: '#F5E4B8', fontSize: 15, fontWeight: '700' },
});
