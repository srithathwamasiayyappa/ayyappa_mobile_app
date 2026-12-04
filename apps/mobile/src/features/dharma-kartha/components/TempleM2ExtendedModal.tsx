import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  ActivityIndicator,
  StyleSheet } from 'react-native';
import { AppAlert } from '../../../components/common/AppAlertModal';
import { ApiService } from '../../../services/api';

export type M2SectionTab = 'announcements' | 'faqs' | 'facilities' | 'staff';

interface Props {
  visible: boolean;
  templeId: number;
  templeName: string;
  initialTab: M2SectionTab;
  onClose: () => void;
}

export const TempleM2ExtendedModal: React.FC<Props> = ({
  visible,
  templeId,
  templeName,
  initialTab,
  onClose,
}) => {
  const [tab, setTab] = useState<M2SectionTab>(initialTab);
  const [loading, setLoading] = useState(false);

  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');

  const [faqs, setFaqs] = useState<any[]>([]);
  const [faqQ, setFaqQ] = useState('');
  const [faqA, setFaqA] = useState('');

  const [facilitiesText, setFacilitiesText] = useState('');
  const [dressCode, setDressCode] = useState('');
  const [bestTime, setBestTime] = useState('');

  const [staff, setStaff] = useState<any[]>([]);
  const [staffPhone, setStaffPhone] = useState('');
  const [staffRole, setStaffRole] = useState<'ADMINISTRATOR' | 'EDITOR' | 'VIEWER'>('EDITOR');

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (visible && templeId) {
      loadTab(tab);
    }
  }, [visible, templeId, tab]);

  const loadTab = async (active: M2SectionTab) => {
    setLoading(true);
    try {
      if (active === 'announcements') {
        const res = await ApiService.getTempleAnnouncements(templeId);
        setAnnouncements(res?.announcements || []);
      } else if (active === 'faqs') {
        const res = await ApiService.getTempleFaqs(templeId);
        setFaqs(res?.faqs || []);
      } else if (active === 'facilities') {
        const res = await ApiService.getFacilitiesAndVisitorInfo(templeId);
        setFacilitiesText((res?.facilities || []).join(', '));
        setDressCode(res?.visitorInfo?.dressCode || '');
        setBestTime(res?.visitorInfo?.bestTimeToVisit || '');
      } else if (active === 'staff') {
        const res = await ApiService.listTempleStaff(templeId);
        setStaff(res?.staff || []);
      }
    } catch (e: any) {
      AppAlert.alert('Notice', e?.message || 'Unable to load temple section.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddAnnouncement = async () => {
    if (!annTitle.trim() || !annContent.trim()) return;
    try {
      await ApiService.createTempleAnnouncement(templeId, {
        title: annTitle.trim(),
        content: annContent.trim(),
      });
      setAnnTitle('');
      setAnnContent('');
      loadTab('announcements');
    } catch (e: any) {
      AppAlert.alert('Error', e?.message || 'Failed to add announcement.');
    }
  };

  const handleAddFaq = async () => {
    if (!faqQ.trim() || !faqA.trim()) return;
    try {
      await ApiService.createTempleFaq(templeId, {
        question: faqQ.trim(),
        answer: faqA.trim(),
      });
      setFaqQ('');
      setFaqA('');
      loadTab('faqs');
    } catch (e: any) {
      AppAlert.alert('Error', e?.message || 'Failed to add FAQ.');
    }
  };

  const handleSaveFacilities = async () => {
    try {
      const facilities = facilitiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      await ApiService.updateFacilitiesAndVisitorInfo(templeId, {
        facilities,
        visitorInfo: {
          dressCode: dressCode.trim(),
          bestTimeToVisit: bestTime.trim(),
        },
      });
      AppAlert.alert('Saved', 'Facilities and visitor information updated.');
    } catch (e: any) {
      AppAlert.alert('Error', e?.message || 'Failed to save facilities.');
    }
  };

  const handleAddStaff = async () => {
    if (!staffPhone.trim()) return;
    try {
      await ApiService.addTempleStaff(templeId, {
        phoneNumber: staffPhone.trim(),
        role: staffRole,
      });
      setStaffPhone('');
      loadTab('staff');
    } catch (e: any) {
      AppAlert.alert('Error', e?.message || 'Failed to add staff member.');
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{templeName}</Text>
              <Text style={styles.subtitle}>Temple Operations & Content</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeText}>Close</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.tabsRow}>
            {(['announcements', 'faqs', 'facilities', 'staff'] as M2SectionTab[]).map((t) => (
              <TouchableOpacity
                key={t}
                onPress={() => setTab(t)}
                style={[styles.tabBtn, tab === t && styles.tabBtnActive]}
              >
                <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
                  {t === 'announcements'
                    ? 'Notices'
                    : t === 'faqs'
                      ? 'FAQs'
                      : t === 'facilities'
                        ? 'Facilities'
                        : 'Staff'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            {loading && <ActivityIndicator color="#0C4A34" style={{ marginVertical: 16 }} />}

            {tab === 'announcements' && (
              <View>
                <TextInput
                  style={styles.input}
                  placeholder="Announcement title"
                  value={annTitle}
                  onChangeText={setAnnTitle}
                />
                <TextInput
                  style={[styles.input, { height: 70 }]}
                  placeholder="Announcement message"
                  multiline
                  value={annContent}
                  onChangeText={setAnnContent}
                />
                <TouchableOpacity style={styles.primaryBtn} onPress={handleAddAnnouncement}>
                  <Text style={styles.primaryBtnText}>Publish Announcement</Text>
                </TouchableOpacity>
                {announcements.map((a) => (
                  <View key={a.id} style={styles.itemCard}>
                    <Text style={styles.itemTitle}>{a.title}</Text>
                    <Text style={styles.itemSub}>{a.content}</Text>
                    <TouchableOpacity
                      onPress={() =>
                        ApiService.deleteTempleAnnouncement(templeId, a.id).then(() =>
                          loadTab('announcements'),
                        )
                      }
                    >
                      <Text style={styles.deleteLink}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            {tab === 'faqs' && (
              <View>
                <TextInput
                  style={styles.input}
                  placeholder="Question"
                  value={faqQ}
                  onChangeText={setFaqQ}
                />
                <TextInput
                  style={[styles.input, { height: 70 }]}
                  placeholder="Answer"
                  multiline
                  value={faqA}
                  onChangeText={setFaqA}
                />
                <TouchableOpacity style={styles.primaryBtn} onPress={handleAddFaq}>
                  <Text style={styles.primaryBtnText}>Add FAQ</Text>
                </TouchableOpacity>
                {faqs.map((f) => (
                  <View key={f.id} style={styles.itemCard}>
                    <Text style={styles.itemTitle}>{f.question}</Text>
                    <Text style={styles.itemSub}>{f.answer}</Text>
                    <TouchableOpacity
                      onPress={() =>
                        ApiService.deleteTempleFaq(templeId, f.id).then(() => loadTab('faqs'))
                      }
                    >
                      <Text style={styles.deleteLink}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            {tab === 'facilities' && (
              <View>
                <Text style={styles.label}>Facilities (comma separated)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Parking, Annadanam, Drinking Water, Shoe Stand"
                  value={facilitiesText}
                  onChangeText={setFacilitiesText}
                />
                <Text style={styles.label}>Dress Code</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Traditional attire recommended"
                  value={dressCode}
                  onChangeText={setDressCode}
                />
                <Text style={styles.label}>Best Time to Visit</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Mandala & Makaravilakku Season"
                  value={bestTime}
                  onChangeText={setBestTime}
                />
                <TouchableOpacity style={styles.primaryBtn} onPress={handleSaveFacilities}>
                  <Text style={styles.primaryBtnText}>Save Facilities & Visitor Info</Text>
                </TouchableOpacity>
              </View>
            )}

            {tab === 'staff' && (
              <View>
                <TextInput
                  style={styles.input}
                  placeholder="Registered 10-digit mobile number"
                  keyboardType="phone-pad"
                  value={staffPhone}
                  onChangeText={setStaffPhone}
                />
                <View style={styles.roleRow}>
                  {(['ADMINISTRATOR', 'EDITOR', 'VIEWER'] as const).map((r) => (
                    <TouchableOpacity
                      key={r}
                      onPress={() => setStaffRole(r)}
                      style={[styles.rolePill, staffRole === r && styles.rolePillActive]}
                    >
                      <Text style={[styles.roleText, staffRole === r && styles.roleTextActive]}>
                        {r}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <TouchableOpacity style={styles.primaryBtn} onPress={handleAddStaff}>
                  <Text style={styles.primaryBtnText}>Assign Temple Staff</Text>
                </TouchableOpacity>
                {staff.map((m) => (
                  <View key={m.id} style={styles.itemCard}>
                    <Text style={styles.itemTitle}>
                      {m.user?.fullName || `User #${m.userId}`} ({m.role})
                    </Text>
                    <Text style={styles.itemSub}>Status: {m.status}</Text>
                    {m.role !== 'OWNER' && m.status !== 'REVOKED' && (
                      <TouchableOpacity
                        onPress={() =>
                          ApiService.revokeTempleStaff(templeId, m.id).then(() => loadTab('staff'))
                        }
                      >
                        <Text style={styles.deleteLink}>Revoke Access</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                ))}
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#FFFDF8',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '85%',
    padding: 16,
  },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 17, fontWeight: '700', color: '#0C251E' },
  subtitle: { fontSize: 12, color: '#5A6D65' },
  closeBtn: { paddingHorizontal: 12, paddingVertical: 6, backgroundColor: '#EFECE3', borderRadius: 8 },
  closeText: { fontSize: 12, fontWeight: '600', color: '#1B3B2E' },
  tabsRow: { flexDirection: 'row', gap: 6, marginBottom: 12 },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#EFECE3',
    alignItems: 'center',
  },
  tabBtnActive: { backgroundColor: '#0C4A34' },
  tabText: { fontSize: 12, fontWeight: '600', color: '#2F483E' },
  tabTextActive: { color: '#FFFFFF' },
  body: { maxHeight: 420 },
  label: { fontSize: 12, fontWeight: '600', color: '#2F483E', marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: '#D6CFC0',
    borderRadius: 10,
    padding: 10,
    backgroundColor: '#FFFFFF',
    marginBottom: 10,
    fontSize: 13,
  },
  primaryBtn: {
    backgroundColor: '#0C4A34',
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 14,
  },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  itemCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5DEC9',
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
  },
  itemTitle: { fontSize: 13, fontWeight: '700', color: '#0C251E' },
  itemSub: { fontSize: 12, color: '#4A5D54', marginTop: 2 },
  deleteLink: { fontSize: 12, color: '#B3261E', fontWeight: '600', marginTop: 6 },
  roleRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  rolePill: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: '#EFECE3',
    alignItems: 'center',
  },
  rolePillActive: { backgroundColor: '#DFA62E' },
  roleText: { fontSize: 11, fontWeight: '600', color: '#2F483E' },
  roleTextActive: { color: '#0C251E' },
});
