import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View } from 'react-native';
import { AppAlert } from '../../../components/common/AppAlertModal';
import { ApiService } from '../../../services/api';
import { SupportedLanguage } from '../../../types';
import { trM5M6 } from '../i18n/poojaOperationsTranslations';

interface Props {
  templeId: number;
  templeName: string;
  currentLanguage: SupportedLanguage;
  onBack: () => void;
}

export const TempleProductsScreen: React.FC<Props> = ({
  templeId,
  templeName,
  currentLanguage,
  onBack,
}) => {
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<any[]>([]);
  const [filter, setFilter] = useState<'all' | 'prasadam' | 'free'>('all');

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const list = await ApiService.getTempleProducts(templeId, {
        isPrasadam: filter === 'prasadam' ? true : undefined,
        freeOnly: filter === 'free' ? true : undefined,
      });
      setProducts(Array.isArray(list) ? list : []);
    } catch (e: any) {
      AppAlert.alert('Error', e?.message || 'Unable to load temple products');
    } finally {
      setLoading(false);
    }
  }, [templeId, filter]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleReserve = async (item: any) => {
    try {
      const pickupDate = new Date().toISOString().slice(0, 10);
      const res = await ApiService.createProductReservation({
        templeId,
        productId: item.id,
        quantity: 1,
        idempotencyKey: `mob-prd-${item.id}-${Date.now()}`,
        pickupDate,
        pickupWindow: '08:00 - 12:00',
      });
      AppAlert.alert(
        'Reserved for Temple Pickup',
        `Reference: ${res.reservationReference} (${res.status})`,
      );
      loadProducts();
    } catch (e: any) {
      AppAlert.alert('Reservation Failed', e?.message || 'Could not reserve product');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>{trM5M6('productsAndPrasadam', currentLanguage)}</Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>{templeName}</Text>
        </View>
      </View>

      <View style={styles.tabs}>
        {(['all', 'prasadam', 'free'] as const).map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.tab, filter === f && styles.tabActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.tabText, filter === f && styles.tabTextActive]}>{f.toUpperCase()}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#C88A2E" />
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.muted}>No published products or prasadam available right now.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.rowTop}>
                <Text style={styles.title}>{item.name}</Text>
                <Text style={styles.price}>
                  {item.pricingModel === 'FREE' || Number(item.priceInr) === 0
                    ? 'FREE'
                    : `₹${Number(item.priceInr).toFixed(2)}`}
                </Text>
              </View>
              <Text style={styles.meta}>
                {item.category?.name || item.productType} • Stock: {item.availableStock} {item.unit}
              </Text>
              {item.allergens ? <Text style={styles.warn}>Allergens: {item.allergens}</Text> : null}
              <TouchableOpacity
                disabled={item.availableStock <= 0}
                style={[styles.cta, item.availableStock <= 0 && { opacity: 0.45 }]}
                onPress={() => handleReserve(item)}
              >
                <Text style={styles.ctaText}>
                  {item.availableStock > 0
                    ? trM5M6('reserveForPickup', currentLanguage)
                    : 'Out of Stock'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FBF7EE' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#112620', gap: 12 },
  backBtn: { paddingVertical: 6, paddingHorizontal: 12, backgroundColor: '#1E3C33', borderRadius: 8 },
  backText: { color: '#F5E4B8', fontWeight: '600', fontSize: 13 },
  headerTitle: { color: '#FFFDF7', fontSize: 17, fontWeight: '700' },
  headerSubtitle: { color: '#D7C49E', fontSize: 12 },
  tabs: { flexDirection: 'row', padding: 12, gap: 8 },
  tab: { flex: 1, paddingVertical: 8, borderRadius: 8, backgroundColor: '#EFE6D2', alignItems: 'center' },
  tabActive: { backgroundColor: '#112620' },
  tabText: { fontSize: 11, fontWeight: '700', color: '#3F4F48' },
  tabTextActive: { color: '#F5E4B8' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  muted: { color: '#5F6F68', fontSize: 13, textAlign: 'center' },
  card: { backgroundColor: '#FFF', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#EADDC2', marginBottom: 12 },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 16, fontWeight: '700', color: '#112620', flex: 1 },
  price: { fontSize: 14, fontWeight: '800', color: '#1B5E20' },
  meta: { fontSize: 12, color: '#4B5B54', marginTop: 4 },
  warn: { fontSize: 11, color: '#8A5600', marginTop: 4 },
  cta: { backgroundColor: '#112620', paddingVertical: 10, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  ctaText: { color: '#F5E4B8', fontWeight: '700', fontSize: 13 },
});
