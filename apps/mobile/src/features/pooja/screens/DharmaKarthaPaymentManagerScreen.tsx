import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View } from 'react-native';
import { AppAlert } from '../../../components/common/AppAlertModal';
import { ApiService } from '../../../services/api';
import { ProfileScreenHeader } from '../../profile/components/ProfileHeaderAndHero';

interface Props {
  templeId: number;
  templeName: string;
  onBack: () => void;
}

export const DharmaKarthaPaymentManagerScreen: React.FC<Props> = ({
  templeId,
  templeName,
  onBack,
}) => {
  const [tab, setTab] = useState<'queue' | 'accounts' | 'refunds'>('queue');
  const [loading, setLoading] = useState(true);
  const [verifications, setVerifications] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [refunds, setRefunds] = useState<any[]>([]);
  const [upiId, setUpiId] = useState('');
  const [holderName, setHolderName] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [vList, aList, rList] = await Promise.all([
        ApiService.dkListPaymentVerifications(templeId).catch(() => []),
        ApiService.dkListPaymentAccounts(templeId).catch(() => []),
        ApiService.dkListRefunds(templeId).catch(() => []),
      ]);
      setVerifications(Array.isArray(vList) ? vList : []);
      setAccounts(Array.isArray(aList) ? aList : []);
      setRefunds(Array.isArray(rList) ? rList : []);
    } finally {
      setLoading(false);
    }
  }, [templeId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleApprovePayment = async (p: any) => {
    try {
      const res = await ApiService.dkApprovePayment(templeId, p.id, {
        receivedAmountInr: Number(p.expectedAmountInr),
        reconciliationRef: `RECON-${p.id}-${Date.now()}`,
        reconciliationDate: new Date().toISOString().slice(0, 10),
        confirmedFundsReceived: true,
        notes: 'Verified against temple account',
      });
      AppAlert.alert(
        'Payment Reconciled',
        res?.bookingConfirmed
          ? 'Payment verified and booking CONFIRMED with receipt.'
          : 'Payment verified; slot capacity resolution required.',
      );
      loadAll();
    } catch (e: any) {
      AppAlert.alert('Verification Error', e?.message || 'Unable to verify payment');
    }
  };

  const handleCreateAccountDraft = async () => {
    if (!upiId.trim() || !holderName.trim()) {
      AppAlert.alert('Required', 'Enter both Account Holder/Trust Name and UPI ID.');
      return;
    }
    try {
      await ApiService.dkCreatePaymentAccount(templeId, {
        primaryMethod: 'UPI',
        accountHolderName: holderName.trim(),
        legalEntityName: holderName.trim(),
        upiId: upiId.trim(),
        upiDisplayName: templeName,
      });
      setUpiId('');
      setHolderName('');
      AppAlert.alert('Saved', 'Payment account draft created. Upload authorization doc & submit for Admin approval.');
      loadAll();
    } catch (e: any) {
      AppAlert.alert('Save Failed', e?.message || 'Unable to create payment account');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0C251E" translucent={false} />
      <ProfileScreenHeader title="Temple Payment Management" onBack={onBack} />
      {templeName ? (
        <View style={styles.templeContextBar}>
          <Text style={styles.templeContextText} numberOfLines={1}>
            🛕 {templeName}
          </Text>
        </View>
      ) : null}

      <View style={styles.tabs}>
        {(['queue', 'accounts', 'refunds'] as const).map((t) => (
          <TouchableOpacity
            key={t}
            style={[styles.tab, tab === t && styles.tabActive]}
            onPress={() => setTab(t)}
          >
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>{t.toUpperCase()}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#C88A2E" />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          {tab === 'queue' &&
            verifications.map((p) => (
              <View key={p.id} style={styles.card}>
                <Text style={styles.cardTitle}>
                  {p.booking?.bookingReference} — {p.paymentStatus}
                </Text>
                <Text style={styles.meta}>
                  Expected: ₹{Number(p.expectedAmountInr).toFixed(2)} • Service: {p.booking?.serviceNameSnapshot}
                </Text>
                {p.submissions?.[0] && (
                  <Text style={styles.meta}>
                    Ref: {p.submissions[0].rawTransactionRef} • Submitted: ₹{Number(p.submissions[0].submittedAmountInr).toFixed(2)}
                  </Text>
                )}
                {['EVIDENCE_SUBMITTED', 'UNDER_REVIEW', 'AMOUNT_MISMATCH', 'LATE_PAYMENT_REVIEW'].includes(
                  p.paymentStatus,
                ) && (
                  <View style={styles.actionRow}>
                    <TouchableOpacity style={styles.smallBtn} onPress={() => handleApprovePayment(p)}>
                      <Text style={styles.smallBtnText}>Verify Funds &amp; Confirm</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.smallBtn, { backgroundColor: '#B3261E' }]}
                      onPress={async () => {
                        await ApiService.dkRejectPayment(templeId, p.id, 'Funds not received in bank statement');
                        loadAll();
                      }}
                    >
                      <Text style={styles.smallBtnText}>Reject</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            ))}

          {tab === 'accounts' && (
            <>
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Configure Temple UPI / Bank Destination</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Temple / Trust Legal Name"
                  value={holderName}
                  onChangeText={setHolderName}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Official Temple UPI ID (e.g. temple@sbi)"
                  value={upiId}
                  onChangeText={setUpiId}
                />
                <TouchableOpacity style={styles.smallBtn} onPress={handleCreateAccountDraft}>
                  <Text style={styles.smallBtnText}>Save Payment Account Draft</Text>
                </TouchableOpacity>
              </View>
              {accounts.map((a) => (
                <View key={a.id} style={styles.card}>
                  <Text style={styles.cardTitle}>Account #{a.id} — {a.status}</Text>
                  <Text style={styles.meta}>
                    Primary: {a.primaryMethod} • Versions: {a.versions?.length || 0}
                  </Text>
                </View>
              ))}
            </>
          )}

          {tab === 'refunds' &&
            refunds.map((r) => (
              <View key={r.id} style={styles.card}>
                <Text style={styles.cardTitle}>{r.refundReference} — {r.status}</Text>
                <Text style={styles.meta}>
                  Requested: ₹{Number(r.requestedAmountInr).toFixed(2)} • Reason: {r.reason}
                </Text>
              </View>
            ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  templeContextBar: {
    backgroundColor: '#123329',
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(223, 166, 46, 0.25)',
  },
  templeContextText: {
    color: '#F5CF78',
    fontSize: 12.5,
    fontWeight: '700',
    textAlign: 'center',
  },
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
  headerTitle: { color: '#FFFDF7', fontSize: 17, fontWeight: '700' },
  headerSubtitle: { color: '#D7C49E', fontSize: 12 },
  tabs: { flexDirection: 'row', padding: 12, gap: 8 },
  tab: { flex: 1, paddingVertical: 8, borderRadius: 8, backgroundColor: '#EFE6D2', alignItems: 'center' },
  tabActive: { backgroundColor: '#112620' },
  tabText: { fontSize: 11, fontWeight: '700', color: '#3F4F48' },
  tabTextActive: { color: '#F5E4B8' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: '#FFF', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#EADDC2', marginBottom: 10 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#112620' },
  meta: { fontSize: 12, color: '#4B5B54', marginTop: 4 },
  actionRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  smallBtn: { backgroundColor: '#112620', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  smallBtnText: { color: '#F5E4B8', fontWeight: '600', fontSize: 12 },
  input: { borderWidth: 1, borderColor: '#E5D7B8', borderRadius: 8, padding: 10, marginVertical: 6 },
});
