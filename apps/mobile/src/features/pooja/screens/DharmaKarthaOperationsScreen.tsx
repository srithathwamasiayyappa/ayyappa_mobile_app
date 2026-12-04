import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View } from 'react-native';
import { AppAlert } from '../../../components/common/AppAlertModal';
import { ApiService } from '../../../services/api';
import { ProfileScreenHeader } from '../../profile/components/ProfileHeaderAndHero';
import { QrScannerScreen } from './QrScannerScreen';

interface Props {
  templeId: number;
  templeName: string;
  onBack: () => void;
}

export const DharmaKarthaOperationsScreen: React.FC<Props> = ({
  templeId,
  templeName,
  onBack,
}) => {
  const [tab, setTab] = useState<'products' | 'pickups' | 'checkin' | 'reports'>('products');
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<any[]>([]);
  const [reservations, setReservations] = useState<any[]>([]);
  const [report, setReport] = useState<any | null>(null);
  const [reportType, setReportType] = useState<string>('bookings');
  const [reportPreset, setReportPreset] = useState<string>('all');
  const [detailedReport, setDetailedReport] = useState<any | null>(null);
  const [passCode, setPassCode] = useState('');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdStock, setNewProdStock] = useState('25');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [p, r, rep] = await Promise.all([
        ApiService.dkListProducts(templeId).catch(() => []),
        ApiService.dkListProductReservations(templeId).catch(() => []),
        ApiService.dkGetOperationsReport(templeId).catch(() => null),
      ]);
      setProducts(Array.isArray(p) ? p : []);
      setReservations(Array.isArray(r) ? r : []);
      setReport(rep);
    } finally {
      setLoading(false);
    }
  }, [templeId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (tab !== 'reports') return;
    ApiService.dkGetDetailedReport(templeId, reportType, reportPreset)
      .then((d) => setDetailedReport(d))
      .catch(() => setDetailedReport(null));
  }, [tab, templeId, reportType, reportPreset]);

  const handleShareCsv = async () => {
    try {
      const csv = await ApiService.dkExportReportCsvText(templeId, reportType, reportPreset);
      await Share.share({
        title: `${templeName} - ${reportType} report`,
        message: csv,
      });
    } catch (e: any) {
      AppAlert.alert('Export failed', e?.message || 'Unable to export report');
    }
  };

  const handleCreateProduct = async () => {
    if (!newProdName.trim()) return;
    try {
      const cats = await ApiService.getProductCategories().catch(() => []);
      const catId = Array.isArray(cats) && cats.length > 0 ? cats[0].id : 1;
      await ApiService.dkCreateProduct(templeId, {
        categoryId: catId,
        name: newProdName.trim(),
        pricingModel: 'FREE',
        initialStock: Number(newProdStock || 10),
        status: 'PUBLISHED',
      });
      setNewProdName('');
      loadAll();
    } catch (e: any) {
      AppAlert.alert('Create Failed', e?.message || 'Unable to create product');
    }
  };

  const handleCheckIn = async () => {
    if (!passCode.trim()) return;
    try {
      const res = await ApiService.dkCheckInQr(templeId, passCode.trim());
      AppAlert.alert('Check-In Success', `Checked in ${res.resourceType} #${res.resourceId}`);
      setPassCode('');
    } catch (e: any) {
      AppAlert.alert('Check-In Rejected', e?.message || 'Invalid or already redeemed pass');
    }
  };

  if (scannerOpen) {
    return (
      <QrScannerScreen
        templeId={templeId}
        templeName={templeName}
        onBack={() => {
          setScannerOpen(false);
          loadAll();
        }}
      />
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0C251E" translucent={false} />
      <ProfileScreenHeader title="Temple Operations & Analytics" onBack={onBack} />
      {templeName ? (
        <View style={styles.templeContextBar}>
          <Text style={styles.templeContextText} numberOfLines={1}>
            🛕 {templeName}
          </Text>
        </View>
      ) : null}

      <View style={styles.tabs}>
        {(['products', 'pickups', 'checkin', 'reports'] as const).map((t) => (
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
          {tab === 'products' && (
            <>
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Quick Add Product / Prasadam</Text>
                <TextInput style={styles.input} placeholder="Product / Prasadam Name" value={newProdName} onChangeText={setNewProdName} />
                <TextInput style={styles.input} placeholder="Opening Stock" keyboardType="numeric" value={newProdStock} onChangeText={setNewProdStock} />
                <TouchableOpacity style={styles.cta} onPress={handleCreateProduct}>
                  <Text style={styles.ctaText}>Save &amp; Publish</Text>
                </TouchableOpacity>
              </View>
              {products.map((p) => (
                <View key={p.id} style={styles.card}>
                  <Text style={styles.cardTitle}>{p.name} ({p.status})</Text>
                  <Text style={styles.meta}>Available: {p.availableStock} • Reserved: {p.reservedStock}</Text>
                </View>
              ))}
            </>
          )}

          {tab === 'pickups' &&
            reservations.map((r) => (
              <View key={r.id} style={styles.card}>
                <Text style={styles.cardTitle}>{r.reservationReference} — {r.product?.name}</Text>
                <Text style={styles.meta}>Qty: {r.quantity} • Status: {r.status}</Text>
                {r.status !== 'COLLECTED' && (
                  <TouchableOpacity
                    style={[styles.cta, { marginTop: 8 }]}
                    onPress={async () => {
                      await ApiService.dkUpdateProductReservation(templeId, r.id, 'COLLECTED');
                      loadAll();
                    }}
                  >
                    <Text style={styles.ctaText}>Mark Collected</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))}

          {tab === 'checkin' && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>QR Pass Check-In Verification</Text>
              <TouchableOpacity
                style={[styles.cta, { backgroundColor: '#C88A2E', marginVertical: 10 }]}
                onPress={() => setScannerOpen(true)}
              >
                <Text style={[styles.ctaText, { color: '#112620' }]}>📷 Open Native Camera QR Scanner</Text>
              </TouchableOpacity>
              <TextInput style={styles.input} placeholder="Or Enter Pass Code Manually (SA-QR-...)" value={passCode} onChangeText={setPassCode} />
              <TouchableOpacity style={styles.cta} onPress={handleCheckIn}>
                <Text style={styles.ctaText}>Verify &amp; Check In</Text>
              </TouchableOpacity>
            </View>
          )}

          {tab === 'reports' && (
            <View style={{ gap: 12 }}>
              {report && (
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>Temple Operations Report</Text>
                  <Text style={styles.meta}>Total Bookings: {report.bookings?.total} (Confirmed: {report.bookings?.confirmed})</Text>
                  <Text style={styles.meta}>Verified Temple Receipts: ₹{report.financials?.verifiedTemplePaymentsInr}</Text>
                  <Text style={styles.meta}>Net Verified Receipts: ₹{report.financials?.netVerifiedTempleReceiptsInr}</Text>
                  <Text style={styles.meta}>Products: {report.inventory?.totalProducts} (Low Stock: {report.inventory?.lowStockCount})</Text>
                  <Text style={styles.meta}>QR Check-Ins: {report.events?.totalCheckIns}</Text>
                </View>
              )}

              <View style={styles.card}>
                <Text style={styles.cardTitle}>Detailed Report & Export</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 6 }}>
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    {['bookings', 'payments', 'refunds', 'inventory', 'low_stock', 'events', 'staff', 'support'].map((rt) => (
                      <TouchableOpacity
                        key={rt}
                        style={[styles.tab, { flex: 0, paddingHorizontal: 10 }, reportType === rt && styles.tabActive]}
                        onPress={() => setReportType(rt)}
                      >
                        <Text style={[styles.tabText, reportType === rt && { color: '#F5E4B8' }]}>
                          {rt.toUpperCase()}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    {['all', 'today', '7d', '30d', 'this_month'].map((pr) => (
                      <TouchableOpacity
                        key={pr}
                        style={[styles.tab, { flex: 0, paddingHorizontal: 10 }, reportPreset === pr && styles.tabActive]}
                        onPress={() => setReportPreset(pr)}
                      >
                        <Text style={[styles.tabText, reportPreset === pr && { color: '#F5E4B8' }]}>
                          {pr.toUpperCase()}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>

                {detailedReport ? (
                  <View style={{ gap: 6 }}>
                    <Text style={styles.meta}>
                      Columns: {(detailedReport.columns || []).join(' | ')}
                    </Text>
                    <Text style={styles.meta}>
                      Total Records: {(detailedReport.rows || []).length}
                    </Text>
                    {(detailedReport.rows || []).slice(0, 8).map((row: string[], idx: number) => (
                      <Text key={idx} style={[styles.meta, { fontSize: 11 }]}>
                        • {row.join(' | ')}
                      </Text>
                    ))}
                  </View>
                ) : (
                  <Text style={styles.meta}>Loading detailed report...</Text>
                )}

                <TouchableOpacity style={[styles.cta, { marginTop: 10 }]} onPress={handleShareCsv}>
                  <Text style={styles.ctaText}>Share / Export CSV</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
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
  header: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#112620', gap: 12 },
  backBtn: { paddingVertical: 6, paddingHorizontal: 12, backgroundColor: '#1E3C33', borderRadius: 8 },
  backText: { color: '#F5E4B8', fontWeight: '600', fontSize: 13 },
  headerTitle: { color: '#FFFDF7', fontSize: 17, fontWeight: '700' },
  headerSubtitle: { color: '#D7C49E', fontSize: 12 },
  tabs: { flexDirection: 'row', padding: 12, gap: 6 },
  tab: { flex: 1, paddingVertical: 8, borderRadius: 8, backgroundColor: '#EFE6D2', alignItems: 'center' },
  tabActive: { backgroundColor: '#112620' },
  tabText: { fontSize: 11, fontWeight: '700', color: '#3F4F48' },
  tabTextActive: { color: '#F5E4B8' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: '#FFF', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#EADDC2', marginBottom: 10 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#112620' },
  meta: { fontSize: 12, color: '#4B5B54', marginTop: 4 },
  input: { borderWidth: 1, borderColor: '#E5D7B8', borderRadius: 8, padding: 10, marginVertical: 6 },
  cta: { backgroundColor: '#112620', paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  ctaText: { color: '#F5E4B8', fontWeight: '700', fontSize: 13 },
});
