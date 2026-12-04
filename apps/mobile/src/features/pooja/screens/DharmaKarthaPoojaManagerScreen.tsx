import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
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

export const DharmaKarthaPoojaManagerScreen: React.FC<Props> = ({
  templeId,
  templeName,
  onBack,
}) => {
  const [tab, setTab] = useState<'services' | 'bookings'>('services');
  const [loading, setLoading] = useState(true);
  const [services, setServices] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any | null>(null);

  const [createVisible, setCreateVisible] = useState(false);
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState<number>(1);
  const [pricingModel, setPricingModel] = useState<'FREE' | 'FIXED' | 'PER_PARTICIPANT' | 'FAMILY_PACKAGE'>('FIXED');
  const [basePriceInr, setBasePriceInr] = useState('251');
  const [durationMinutes, setDurationMinutes] = useState('30');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [cats, svcs, bks, stats] = await Promise.all([
        ApiService.getPoojaCategories().catch(() => []),
        ApiService.dkListPoojaServices(templeId).catch(() => []),
        ApiService.dkListPoojaBookings(templeId).catch(() => []),
        ApiService.dkGetPoojaBookingAnalytics(templeId).catch(() => null),
      ]);
      setCategories(Array.isArray(cats) ? cats : []);
      if (Array.isArray(cats) && cats.length > 0) setCategoryId(cats[0].id);
      setServices(Array.isArray(svcs) ? svcs : []);
      setBookings(Array.isArray(bks) ? bks : []);
      setAnalytics(stats);
    } finally {
      setLoading(false);
    }
  }, [templeId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreateService = async () => {
    if (!name.trim()) {
      AppAlert.alert('Required', 'Please enter a pooja service name.');
      return;
    }
    try {
      await ApiService.dkCreatePoojaService(templeId, {
        categoryId,
        name: name.trim(),
        pricingModel,
        basePriceInr: pricingModel === 'FREE' ? 0 : Number(basePriceInr || 0),
        durationMinutes: Number(durationMinutes || 30),
        status: 'PUBLISHED',
      });
      setCreateVisible(false);
      setName('');
      loadAll();
    } catch (e: any) {
      AppAlert.alert('Create Failed', e?.message || 'Unable to create pooja service');
    }
  };

  const handleGenerateNext14DaysSlots = async (serviceId: number) => {
    const today = new Date();
    const fromDate = today.toISOString().slice(0, 10);
    const toDate = new Date(today.getTime() + 14 * 24 * 3600 * 1000).toISOString().slice(0, 10);
    try {
      await ApiService.dkCreatePoojaSchedule(templeId, serviceId, {
        scheduleType: 'RECURRING_DAILY',
        startDate: fromDate,
        endDate: toDate,
        startTime: '06:00',
        endTime: '11:00',
        slotDurationMin: 30,
        maxBookingsPerSlot: 5,
        maxParticipantsPerSlot: 20,
      }).catch(() => {});
      const res = await ApiService.dkGeneratePoojaSlots(templeId, serviceId, fromDate, toDate);
      AppAlert.alert('Slots Generated', `Generated ${res?.generatedCount ?? 0} slot(s) for next 14 days.`);
    } catch (e: any) {
      AppAlert.alert('Slot Generation Failed', e?.message || 'Could not generate slots');
    }
  };

  const handleApprove = async (bookingId: number) => {
    try {
      const res = await ApiService.dkApprovePoojaBooking(templeId, bookingId);
      AppAlert.alert('Updated', `Booking transitioned to ${res.status}`);
      loadAll();
    } catch (e: any) {
      AppAlert.alert('Error', e?.message || 'Could not approve booking');
    }
  };

  const handleReject = async (bookingId: number) => {
    try {
      await ApiService.dkRejectPoojaBooking(templeId, bookingId, 'Temple slot unavailable');
      loadAll();
    } catch (e: any) {
      AppAlert.alert('Error', e?.message || 'Could not reject booking');
    }
  };

  const handleComplete = async (bookingId: number) => {
    try {
      await ApiService.dkCompletePoojaBooking(templeId, bookingId);
      loadAll();
    } catch (e: any) {
      AppAlert.alert('Error', e?.message || 'Could not complete booking');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0C251E" translucent={false} />
      <ProfileScreenHeader title="Pooja & Booking Manager" onBack={onBack} />
      {templeName ? (
        <View style={styles.templeContextBar}>
          <Text style={styles.templeContextText} numberOfLines={1}>
            🛕 {templeName}
          </Text>
        </View>
      ) : null}

      {analytics && (
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statVal}>{analytics.totalServices}</Text>
            <Text style={styles.statLabel}>Services</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statVal}>{analytics.publishedServices}</Text>
            <Text style={styles.statLabel}>Published</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statVal}>{analytics.totalBookings}</Text>
            <Text style={styles.statLabel}>Bookings</Text>
          </View>
        </View>
      )}

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, tab === 'services' && styles.tabActive]}
          onPress={() => setTab('services')}
        >
          <Text style={[styles.tabText, tab === 'services' && styles.tabTextActive]}>
            Services & Slots ({services.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === 'bookings' && styles.tabActive]}
          onPress={() => setTab('bookings')}
        >
          <Text style={[styles.tabText, tab === 'bookings' && styles.tabTextActive]}>
            Booking Requests ({bookings.length})
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#C88A2E" />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          {tab === 'services' && (
            <>
              <TouchableOpacity style={styles.addBtn} onPress={() => setCreateVisible(true)}>
                <Text style={styles.addBtnText}>+ Create Pooja Service</Text>
              </TouchableOpacity>
              {services.map((s) => (
                <View key={s.id} style={styles.card}>
                  <Text style={styles.cardTitle}>{s.name}</Text>
                  <Text style={styles.meta}>
                    {s.pricingModel} • ₹{Number(s.basePriceInr).toFixed(2)} • {s.status}
                  </Text>
                  <View style={styles.actionRow}>
                    <TouchableOpacity
                      style={styles.smallBtn}
                      onPress={() => handleGenerateNext14DaysSlots(s.id)}
                    >
                      <Text style={styles.smallBtnText}>Generate 14d Slots</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.smallBtn, { backgroundColor: '#7A3019' }]}
                      onPress={async () => {
                        await ApiService.dkDeletePoojaService(templeId, s.id);
                        loadAll();
                      }}
                    >
                      <Text style={styles.smallBtnText}>Archive/Delete</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </>
          )}

          {tab === 'bookings' &&
            bookings.map((b) => (
              <View key={b.id} style={styles.card}>
                <Text style={styles.cardTitle}>
                  {b.bookingReference} — {b.serviceNameSnapshot}
                </Text>
                <Text style={styles.meta}>
                  Devotee: {b.user?.fullName || 'Devotee'} • {String(b.bookingDate).slice(0, 10)} ({b.slotTimeLabel})
                </Text>
                <Text style={styles.meta}>
                  Status: {b.status} • {b.paymentStatus} • ₹{Number(b.totalAmountInr).toFixed(2)}
                </Text>
                <View style={styles.actionRow}>
                  {b.status === 'REQUEST_SUBMITTED' && (
                    <>
                      <TouchableOpacity style={styles.smallBtn} onPress={() => handleApprove(b.id)}>
                        <Text style={styles.smallBtnText}>Approve</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.smallBtn, { backgroundColor: '#B3261E' }]}
                        onPress={() => handleReject(b.id)}
                      >
                        <Text style={styles.smallBtnText}>Reject</Text>
                      </TouchableOpacity>
                    </>
                  )}
                  {b.status === 'CONFIRMED' && (
                    <TouchableOpacity style={styles.smallBtn} onPress={() => handleComplete(b.id)}>
                      <Text style={styles.smallBtnText}>Mark Completed</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))}
        </ScrollView>
      )}

      <Modal visible={createVisible} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalBox}>
            <Text style={styles.cardTitle}>New Temple Pooja Service</Text>
            <TextInput
              style={styles.input}
              placeholder="Pooja Name (e.g., Neyyabhishekam)"
              value={name}
              onChangeText={setName}
            />
            <Text style={styles.meta}>
              Category ID: {categoryId} ({categories.find((c) => c.id === categoryId)?.name || 'Default'})
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginVertical: 8 }}>
              {(['FREE', 'FIXED', 'PER_PARTICIPANT', 'FAMILY_PACKAGE'] as const).map((m) => (
                <TouchableOpacity
                  key={m}
                  style={[styles.chip, pricingModel === m && styles.chipActive]}
                  onPress={() => setPricingModel(m)}
                >
                  <Text style={[styles.chipText, pricingModel === m && { color: '#F5E4B8' }]}>
                    {m}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {pricingModel !== 'FREE' && (
              <TextInput
                style={styles.input}
                placeholder="Base Price (INR)"
                keyboardType="numeric"
                value={basePriceInr}
                onChangeText={setBasePriceInr}
              />
            )}
            <TextInput
              style={styles.input}
              placeholder="Duration (Minutes)"
              keyboardType="numeric"
              value={durationMinutes}
              onChangeText={setDurationMinutes}
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity
                style={[styles.smallBtn, { flex: 1, backgroundColor: '#666' }]}
                onPress={() => setCreateVisible(false)}
              >
                <Text style={styles.smallBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.smallBtn, { flex: 1 }]} onPress={handleCreateService}>
                <Text style={styles.smallBtnText}>Save & Publish</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  statsRow: { flexDirection: 'row', padding: 12, gap: 8 },
  statBox: { flex: 1, backgroundColor: '#FFF', borderRadius: 10, padding: 10, alignItems: 'center', borderWidth: 1, borderColor: '#EADDC2' },
  statVal: { fontSize: 18, fontWeight: '800', color: '#112620' },
  statLabel: { fontSize: 11, color: '#5F6F68' },
  tabs: { flexDirection: 'row', paddingHorizontal: 12, gap: 8 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 8, backgroundColor: '#EFE6D2', alignItems: 'center' },
  tabActive: { backgroundColor: '#112620' },
  tabText: { fontSize: 12, fontWeight: '700', color: '#3F4F48' },
  tabTextActive: { color: '#F5E4B8' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  addBtn: { backgroundColor: '#C88A2E', paddingVertical: 12, borderRadius: 10, alignItems: 'center', marginBottom: 12 },
  addBtnText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
  card: { backgroundColor: '#FFF', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#EADDC2', marginBottom: 10 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#112620' },
  meta: { fontSize: 12, color: '#4B5B54', marginTop: 4 },
  actionRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  smallBtn: { backgroundColor: '#112620', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  smallBtnText: { color: '#F5E4B8', fontWeight: '600', fontSize: 12 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalBox: { backgroundColor: '#FFF', borderRadius: 14, padding: 16 },
  input: { borderWidth: 1, borderColor: '#E5D7B8', borderRadius: 8, padding: 10, marginVertical: 6 },
  chip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: '#EFE6D2' },
  chipActive: { backgroundColor: '#112620' },
  chipText: { fontSize: 11, fontWeight: '700', color: '#112620' },
});
