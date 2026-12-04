import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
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
import { SupportedLanguage } from '../../../types';
import { trM5M6 } from '../i18n/poojaOperationsTranslations';
import { QrPassDisplay } from '../components/QrPassDisplay';

interface Props {
  currentLanguage: SupportedLanguage;
  onBack: () => void;
}

export const MyOperationsScreen: React.FC<Props> = ({ currentLanguage, onBack }) => {
  const [tab, setTab] = useState<'products' | 'events' | 'passes' | 'visits' | 'support'>('products');
  const [loading, setLoading] = useState(true);
  const [reservations, setReservations] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [passes, setPasses] = useState<any[]>([]);
  const [visits, setVisits] = useState<any>({ completedPoojaVisits: [], attendedEvents: [], collectedProducts: [] });
  const [tickets, setTickets] = useState<any[]>([]);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [r, e, p, v, t] = await Promise.all([
        ApiService.getMyProductReservations().catch(() => []),
        ApiService.getMyEventRegistrations().catch(() => []),
        ApiService.getMyAccessPasses().catch(() => []),
        ApiService.getMyVisitHistory().catch(() => ({ completedPoojaVisits: [], attendedEvents: [], collectedProducts: [] })),
        ApiService.getMySupportTickets().catch(() => []),
      ]);
      setReservations(Array.isArray(r) ? r : []);
      setEvents(Array.isArray(e) ? e : []);
      setPasses(Array.isArray(p) ? p : []);
      setVisits(v || { completedPoojaVisits: [], attendedEvents: [], collectedProducts: [] });
      setTickets(Array.isArray(t) ? t : []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreateTicket = async () => {
    if (!subject.trim() || !message.trim()) {
      AppAlert.alert('Required', 'Please enter subject and message.');
      return;
    }
    try {
      await ApiService.createSupportTicket({ subject: subject.trim(), message: message.trim() });
      setSubject('');
      setMessage('');
      loadAll();
    } catch (e: any) {
      AppAlert.alert('Error', e?.message || 'Unable to create ticket');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Temple Activities</Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScroll}>
        {(
          [
            ['products', 'Products'],
            ['events', 'Events'],
            ['passes', trM5M6('myQrPasses', currentLanguage)],
            ['visits', trM5M6('visitHistory', currentLanguage)],
            ['support', trM5M6('supportTickets', currentLanguage)],
          ] as const
        ).map(([k, label]) => (
          <TouchableOpacity
            key={k}
            style={[styles.tab, tab === k && styles.tabActive]}
            onPress={() => setTab(k)}
          >
            <Text style={[styles.tabText, tab === k && styles.tabTextActive]}>{label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#C88A2E" />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          {tab === 'products' &&
            reservations.map((r) => (
              <View key={r.id} style={styles.card}>
                <Text style={styles.cardTitle}>{r.reservationReference} — {r.product?.name}</Text>
                <Text style={styles.meta}>Qty: {r.quantity} • Pickup: {r.pickupDate} • {r.status}</Text>
              </View>
            ))}

          {tab === 'events' &&
            events.map((ev) => (
              <View key={ev.id} style={styles.card}>
                <Text style={styles.cardTitle}>{ev.registrationReference} — {ev.event?.title}</Text>
                <Text style={styles.meta}>Participants: {ev.participantCount} • {ev.status}</Text>
              </View>
            ))}

          {tab === 'passes' &&
            passes.map((p) => (
              <View key={p.id} style={styles.card}>
                <Text style={styles.cardTitle}>{p.passCode}</Text>
                <Text style={styles.meta}>
                  {p.resourceType} #{p.resourceId} • Status: {p.status}
                </Text>
                <Text style={styles.meta}>
                  Valid: {String(p.validFrom).slice(0, 10)} → {String(p.validUntil).slice(0, 10)}
                </Text>
                {p.status === 'ACTIVE' && (
                  <View style={{ marginTop: 10 }}>
                    <QrPassDisplay value={p.passCode} size={150} />
                  </View>
                )}
              </View>
            ))}

          {tab === 'visits' && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Verified Visit History</Text>
              <Text style={styles.meta}>Completed Poojas: {visits.completedPoojaVisits?.length || 0}</Text>
              <Text style={styles.meta}>Checked-In Events: {visits.attendedEvents?.length || 0}</Text>
              <Text style={styles.meta}>Collected Prasadam/Products: {visits.collectedProducts?.length || 0}</Text>
            </View>
          )}

          {tab === 'support' && (
            <>
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Create Support Ticket</Text>
                <TextInput style={styles.input} placeholder="Subject" value={subject} onChangeText={setSubject} />
                <TextInput style={styles.input} placeholder="Message" value={message} onChangeText={setMessage} />
                <TouchableOpacity style={styles.cta} onPress={handleCreateTicket}>
                  <Text style={styles.ctaText}>Submit Ticket</Text>
                </TouchableOpacity>
              </View>
              {tickets.map((t) => (
                <View key={t.id} style={styles.card}>
                  <Text style={styles.cardTitle}>{t.ticketNumber} — {t.subject}</Text>
                  <Text style={styles.meta}>Status: {t.status}</Text>
                </View>
              ))}
            </>
          )}
        </ScrollView>
      )}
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
  tabScroll: { maxHeight: 54, paddingHorizontal: 12, paddingVertical: 8 },
  tab: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8, backgroundColor: '#EFE6D2', marginRight: 8 },
  tabActive: { backgroundColor: '#112620' },
  tabText: { fontSize: 12, fontWeight: '700', color: '#3F4F48' },
  tabTextActive: { color: '#F5E4B8' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: '#FFF', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#EADDC2', marginBottom: 10 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#112620' },
  meta: { fontSize: 12, color: '#4B5B54', marginTop: 4 },
  input: { borderWidth: 1, borderColor: '#E5D7B8', borderRadius: 8, padding: 10, marginVertical: 6 },
  cta: { backgroundColor: '#112620', paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  ctaText: { color: '#F5E4B8', fontWeight: '700', fontSize: 13 },
});
