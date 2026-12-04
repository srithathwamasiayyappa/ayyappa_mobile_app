import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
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
import { QrPassDisplay } from '../components/QrPassDisplay';
import { AppAlertModal } from '../../../components/common/AppAlertModal';

interface Props {
  onBack: () => void;
  onOpenPayment?: (bookingId: number) => void;
}

const ACTIVE_STATUSES = ['SLOT_HELD', 'REQUEST_SUBMITTED', 'AWAITING_PAYMENT', 'CONFIRMED', 'RESCHEDULED'];

export const MyPoojaBookingsScreen: React.FC<Props> = ({ onBack, onOpenPayment }) => {
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState<any[]>([]);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed' | 'cancelled'>('all');
  const [selected, setSelected] = useState<any | null>(null);
  const [selectedPass, setSelectedPass] = useState<any | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelModalVisible, setCancelModalVisible] = useState(false);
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
        ? 'Your session is not active. Please sign in again to view your pooja bookings.'
        : message,
      type: isAuthErr ? 'warning' : type,
    });
  };

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const list = await ApiService.getMyPoojaBookings();
      setBookings(Array.isArray(list) ? list : []);
    } catch (e: any) {
      showPopup('Unable to Load Bookings', e?.message || 'Could not load your pooja bookings.', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const filtered = bookings.filter((b) => {
    if (filter === 'active') return ACTIVE_STATUSES.includes(b.status);
    if (filter === 'completed') return b.status === 'COMPLETED';
    if (filter === 'cancelled') {
      return ['CANCELLED_BY_DEVOTEE', 'REJECTED_BY_TEMPLE', 'EXPIRED'].includes(b.status);
    }
    return true;
  });

  const handleOpenDetail = async (item: any) => {
    setSelectedPass(null);
    try {
      const detail = await ApiService.getMyPoojaBookingDetail(item.id);
      setSelected(detail);
      if (detail?.status === 'CONFIRMED') {
        ApiService.generateAccessPass('POOJA_BOOKING', detail.id)
          .then((p) => setSelectedPass(p))
          .catch(() => {});
      }
    } catch {
      setSelected(item);
    }
  };

  const handleConfirmCancel = async () => {
    if (!selected || !cancelReason.trim()) {
      showPopup('Reason Required', 'Please provide a cancellation reason.', 'warning');
      return;
    }
    try {
      await ApiService.cancelMyPoojaBooking(selected.id, cancelReason.trim());
      setCancelModalVisible(false);
      setCancelReason('');
      setSelected(null);
      loadBookings();
    } catch (e: any) {
      showPopup('Cancel Failed', e?.message || 'Could not cancel booking', 'error');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Pooja Bookings</Text>
      </View>

      <View style={styles.tabs}>
        {(['all', 'active', 'completed', 'cancelled'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, filter === tab && styles.tabActive]}
            onPress={() => setFilter(tab)}
          >
            <Text style={[styles.tabText, filter === tab && styles.tabTextActive]}>
              {tab.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#C88A2E" />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(b) => String(b.id)}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.muted}>No pooja bookings found in this category.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} onPress={() => handleOpenDetail(item)}>
              <View style={styles.cardTop}>
                <Text style={styles.ref}>{item.bookingReference}</Text>
                <Text style={styles.status}>{item.status}</Text>
              </View>
              <Text style={styles.serviceName}>{item.serviceNameSnapshot}</Text>
              <Text style={styles.meta}>
                {item.temple?.name} • {String(item.bookingDate).slice(0, 10)} ({item.slotTimeLabel})
              </Text>
              <Text style={styles.meta}>
                Total: ₹{Number(item.totalAmountInr).toFixed(2)} • {item.paymentStatus}
              </Text>
            </TouchableOpacity>
          )}
        />
      )}

      <Modal visible={Boolean(selected)} animationType="slide" onRequestClose={() => setSelected(null)}>
        <SafeAreaView style={styles.container}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => setSelected(null)} style={styles.backBtn}>
              <Text style={styles.backText}>Close</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{selected?.bookingReference}</Text>
          </View>
          {selected && (
            <ScrollView contentContainerStyle={{ padding: 16 }}>
              <View style={styles.card}>
                <Text style={styles.serviceName}>{selected.serviceNameSnapshot}</Text>
                <Text style={styles.meta}>Temple: {selected.temple?.name}</Text>
                <Text style={styles.meta}>
                  Date & Slot: {String(selected.bookingDate).slice(0, 10)} ({selected.slotTimeLabel})
                </Text>
                <Text style={styles.meta}>Status: {selected.status}</Text>
                <Text style={styles.meta}>Payment State: {selected.paymentStatus}</Text>
                <Text style={styles.meta}>
                  Total: ₹{Number(selected.totalAmountInr).toFixed(2)} ({selected.participantCount} participant(s))
                </Text>
              </View>

              {Array.isArray(selected.participants) && selected.participants.length > 0 && (
                <View style={styles.card}>
                  <Text style={styles.sectionTitle}>Participants</Text>
                  {selected.participants.map((p: any) => (
                    <Text key={p.id} style={styles.meta}>
                      • {p.fullName} {p.gotram ? `(${p.gotram})` : ''} {p.nakshatram ? `- ${p.nakshatram}` : ''}
                    </Text>
                  ))}
                </View>
              )}

              {Array.isArray(selected.statusHistory) && selected.statusHistory.length > 0 && (
                <View style={styles.card}>
                  <Text style={styles.sectionTitle}>Status Timeline</Text>
                  {selected.statusHistory.map((h: any) => (
                    <Text key={h.id} style={styles.meta}>
                      • {h.fromStatus || 'NEW'} → {h.toStatus} ({h.actorRole}) {h.reason ? `— ${h.reason}` : ''}
                    </Text>
                  ))}
                </View>
              )}

              {selected.status === 'CONFIRMED' && selectedPass && (
                <View style={styles.card}>
                  <Text style={styles.sectionTitle}>Temple Entry QR Pass ({selectedPass.status})</Text>
                  <QrPassDisplay value={selectedPass.passCode} size={160} />
                  <Text style={[styles.meta, { textAlign: 'center', marginTop: 6 }]}>
                    Pass Code: {selectedPass.passCode}
                  </Text>
                </View>
              )}

              {onOpenPayment && !selected.isFreeService && (
                <TouchableOpacity
                  style={[styles.cancelBtn, { backgroundColor: '#112620' }]}
                  onPress={() => {
                    const id = selected.id;
                    setSelected(null);
                    onOpenPayment(id);
                  }}
                >
                  <Text style={styles.cancelText}>Payment Instructions / Receipt</Text>
                </TouchableOpacity>
              )}

              {ACTIVE_STATUSES.includes(selected.status) && (
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => setCancelModalVisible(true)}
                >
                  <Text style={styles.cancelText}>Cancel Booking Request</Text>
                </TouchableOpacity>
              )}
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
      </Modal>

      <Modal visible={cancelModalVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalBox}>
            <Text style={styles.sectionTitle}>Cancel Pooja Booking</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter reason for cancellation"
              value={cancelReason}
              onChangeText={setCancelReason}
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity
                style={[styles.backBtn, { flex: 1, alignItems: 'center' }]}
                onPress={() => setCancelModalVisible(false)}
              >
                <Text style={styles.backText}>Keep</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.cancelBtn, { flex: 1, marginTop: 0 }]}
                onPress={handleConfirmCancel}
              >
                <Text style={styles.cancelText}>Confirm Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  tabs: { flexDirection: 'row', padding: 12, gap: 6 },
  tab: { flex: 1, paddingVertical: 8, borderRadius: 8, backgroundColor: '#EFE6D2', alignItems: 'center' },
  tabActive: { backgroundColor: '#112620' },
  tabText: { fontSize: 11, fontWeight: '700', color: '#3F4F48' },
  tabTextActive: { color: '#F5E4B8' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  muted: { color: '#5F6F68', fontSize: 13 },
  card: { backgroundColor: '#FFF', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#EADDC2', marginBottom: 12 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  ref: { fontSize: 12, fontWeight: '700', color: '#8A5600' },
  status: { fontSize: 11, fontWeight: '700', color: '#112620', backgroundColor: '#EFE6D2', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  serviceName: { fontSize: 16, fontWeight: '700', color: '#112620', marginBottom: 4 },
  meta: { fontSize: 12, color: '#4B5B54', marginBottom: 3 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#112620', marginBottom: 6 },
  cancelBtn: { backgroundColor: '#B3261E', paddingVertical: 12, borderRadius: 10, alignItems: 'center', marginTop: 8 },
  cancelText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalBox: { backgroundColor: '#FFF', borderRadius: 14, padding: 16 },
  input: { borderWidth: 1, borderColor: '#E5D7B8', borderRadius: 8, padding: 10, marginVertical: 10 },
});
