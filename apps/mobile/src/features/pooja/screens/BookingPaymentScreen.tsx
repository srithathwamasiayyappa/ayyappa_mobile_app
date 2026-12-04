import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View } from 'react-native';
import { AppAlert } from '../../../components/common/AppAlertModal';
import * as ImagePicker from 'expo-image-picker';
import { ApiService } from '../../../services/api';
import { DocumentPickerCard, PickedDocument } from '../components/DocumentPickerCard';

interface Props {
  bookingId: number;
  onBack: () => void;
}

export const BookingPaymentScreen: React.FC<Props> = ({ bookingId, onBack }) => {
  const [loading, setLoading] = useState(true);
  const [instructions, setInstructions] = useState<any | null>(null);
  const [paymentStatusData, setPaymentStatusData] = useState<any | null>(null);
  const [receipt, setReceipt] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'BANK_TRANSFER'>('UPI');
  const [transactionRef, setTransactionRef] = useState('');
  const [submittedAmount, setSubmittedAmount] = useState('');
  const [transferDate, setTransferDate] = useState(new Date().toISOString().slice(0, 10));
  const [confirmed, setConfirmed] = useState(false);
  const [evidenceDoc, setEvidenceDoc] = useState<PickedDocument | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const platform = Platform.OS === 'ios' ? 'ios' : 'android';

  const loadPaymentData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const statusRes = await ApiService.getBookingPaymentStatus(bookingId).catch(() => null);
      setPaymentStatusData(statusRes);
      if (statusRes?.receipt) setReceipt(statusRes.receipt);
      if (statusRes?.totalAmountInr) setSubmittedAmount(String(Number(statusRes.totalAmountInr).toFixed(2)));

      try {
        const inst = await ApiService.getBookingPaymentInstructions(bookingId, platform);
        setInstructions(inst);
        if (inst?.expectedAmountInr) {
          setSubmittedAmount(String(Number(inst.expectedAmountInr).toFixed(2)));
        }
      } catch (e: any) {
        setError(e?.message || 'Payment instructions unavailable');
      }
    } finally {
      setLoading(false);
    }
  }, [bookingId, platform]);

  useEffect(() => {
    loadPaymentData();
  }, [loadPaymentData]);

  const handleSubmitEvidence = async () => {
    if (!transactionRef.trim()) {
      AppAlert.alert('Required', 'Please enter Transaction ID / UTR.');
      return;
    }
    if (!confirmed) {
      AppAlert.alert('Confirmation Required', 'Confirm that this payment evidence belongs to this booking.');
      return;
    }
    if (!evidenceDoc) {
      AppAlert.alert('Screenshot / Receipt Required', 'Please select or capture your payment screenshot or PDF receipt.');
      return;
    }
    setSubmitting(true);
    try {
      await ApiService.submitBookingPaymentEvidence(
        bookingId,
        {
          idempotencyKey: `mob-pay-${bookingId}-${Date.now()}`,
          paymentMethod,
          transactionRef: transactionRef.trim(),
          submittedAmountInr: Number(submittedAmount || 0),
          transferDate,
          evidenceConfirmed: true,
          evidenceFileName: evidenceDoc.fileName,
          evidenceBase64Data: evidenceDoc.base64Data,
        },
        platform,
      );
      AppAlert.alert('Evidence Submitted', 'Payment proof sent to Dharmakartha for manual verification.');
      loadPaymentData();
    } catch (e: any) {
      AppAlert.alert('Submission Failed', e?.message || 'Could not submit payment evidence');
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
        <Text style={styles.headerTitle}>Temple Payment &amp; Evidence</Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#C88A2E" />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.body}>
          {paymentStatusData && (
            <View style={styles.card}>
              <Text style={styles.badge}>
                Booking: {paymentStatusData.bookingReference} • {paymentStatusData.status}
              </Text>
              <Text style={styles.meta}>
                Payment Status: {paymentStatusData.payment?.paymentStatus || paymentStatusData.paymentStatus}
              </Text>
            </View>
          )}

          {receipt && (
            <View style={[styles.card, { borderColor: '#2E7D32', backgroundColor: '#F1F8E9' }]}>
              <Text style={styles.sectionTitle}>Digital Booking Receipt</Text>
              <Text style={styles.meta}>Receipt No: {receipt.receiptNumber}</Text>
              <Text style={styles.meta}>Verification Code: {receipt.verificationCode}</Text>
              <Text style={styles.meta}>Temple: {receipt.templeLegalName}</Text>
              <Text style={styles.meta}>Verified Amount: ₹{Number(receipt.verifiedAmountInr).toFixed(2)}</Text>
            </View>
          )}

          {error && (
            <View style={styles.card}>
              <Text style={{ color: '#B3261E', fontWeight: '600' }}>{error}</Text>
            </View>
          )}

          {instructions && (
            <>
              <View style={styles.card}>
                <Text style={styles.sectionTitle}>Pay Directly to Temple</Text>
                <Text style={styles.price}>₹{Number(instructions.expectedAmountInr).toFixed(2)}</Text>
                {instructions.destination?.upiId ? (
                  <Text style={styles.meta}>UPI ID: {instructions.destination.upiId}</Text>
                ) : null}
                {instructions.upiQrPayload ? (
                  <Text style={styles.qrBox}>{instructions.upiQrPayload}</Text>
                ) : null}
                {instructions.destination?.accountHolderName ? (
                  <>
                    <Text style={styles.meta}>Account Holder: {instructions.destination.accountHolderName}</Text>
                    <Text style={styles.meta}>Account No: {instructions.destination.accountNumberMasked}</Text>
                    <Text style={styles.meta}>IFSC: {instructions.destination.ifscCode}</Text>
                  </>
                ) : null}
                <Text style={styles.warn}>
                  Your booking is confirmed ONLY after Dharmakartha verifies receipt of funds.
                </Text>
              </View>

              <View style={styles.card}>
                <Text style={styles.sectionTitle}>Submit Payment Evidence</Text>
                <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
                  {(['UPI', 'BANK_TRANSFER'] as const).map((m) => (
                    <TouchableOpacity
                      key={m}
                      style={[styles.chip, paymentMethod === m && styles.chipActive]}
                      onPress={() => setPaymentMethod(m)}
                    >
                      <Text style={[styles.chipText, paymentMethod === m && { color: '#F5E4B8' }]}>
                        {m}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="Transaction ID / UTR *"
                  value={transactionRef}
                  onChangeText={setTransactionRef}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Amount Transferred (INR)"
                  keyboardType="numeric"
                  value={submittedAmount}
                  onChangeText={setSubmittedAmount}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Transfer Date (YYYY-MM-DD)"
                  value={transferDate}
                  onChangeText={setTransferDate}
                />
                <DocumentPickerCard
                  label="Payment Screenshot or PDF Receipt *"
                  value={evidenceDoc}
                  onChange={setEvidenceDoc}
                />
                <TouchableOpacity style={styles.consentRow} onPress={() => setConfirmed((v) => !v)}>
                  <Text style={styles.checkbox}>{confirmed ? '☑' : '☐'}</Text>
                  <Text style={styles.consentText}>
                    I confirm this transaction evidence belongs to {instructions.bookingReference}.
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.cta} onPress={handleSubmitEvidence} disabled={submitting}>
                  <Text style={styles.ctaText}>
                    {submitting ? 'Submitting...' : 'Submit Payment Proof'}
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FBF7EE' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#112620',
    gap: 12,
  },
  backBtn: { paddingVertical: 6, paddingHorizontal: 12, backgroundColor: '#1E3C33', borderRadius: 8 },
  backText: { color: '#F5E4B8', fontWeight: '600', fontSize: 13 },
  headerTitle: { flex: 1, color: '#FFFDF7', fontSize: 17, fontWeight: '700' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  body: { padding: 16, gap: 12 },
  card: { backgroundColor: '#FFF', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#EADDC2' },
  badge: { fontSize: 13, fontWeight: '800', color: '#8A5600', marginBottom: 4 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#112620', marginBottom: 8 },
  price: { fontSize: 22, fontWeight: '800', color: '#1B5E20', marginBottom: 6 },
  meta: { fontSize: 13, color: '#3F4F48', marginBottom: 4 },
  qrBox: { fontSize: 11, backgroundColor: '#F4EFE2', padding: 10, borderRadius: 8, marginVertical: 6, color: '#112620' },
  warn: { fontSize: 12, color: '#8A5600', marginTop: 8, fontWeight: '600' },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: '#EFE6D2' },
  chipActive: { backgroundColor: '#112620' },
  chipText: { fontSize: 12, fontWeight: '700', color: '#112620' },
  input: { borderWidth: 1, borderColor: '#E5D7B8', borderRadius: 8, padding: 10, marginBottom: 8 },
  consentRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 8 },
  checkbox: { fontSize: 20, color: '#112620' },
  consentText: { flex: 1, fontSize: 12, color: '#3F4F48' },
  cta: { backgroundColor: '#112620', paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  ctaText: { color: '#F5E4B8', fontSize: 15, fontWeight: '700' },
});
