import React, { useEffect, useState, useCallback } from 'react';
import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ApiService } from '../../../services/api';
import { SupportedLanguage } from '../../../types';

interface Props {
  templeId: number;
  templeName: string;
  currentLanguage: SupportedLanguage;
  onBack: () => void;
  onSelectService: (service: any) => void;
}

export const PoojaServicesListScreen: React.FC<Props> = ({
  templeId,
  templeName,
  currentLanguage,
  onBack,
  onSelectService,
}) => {
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [services, setServices] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cats, list] = await Promise.all([
        ApiService.getPoojaCategories().catch(() => []),
        ApiService.getTemplePoojaServices(templeId, {
          categoryId: selectedCategoryId ?? undefined,
          search: search.trim() || undefined,
          lang: currentLanguage,
        }),
      ]);
      setCategories(Array.isArray(cats) ? cats : []);
      setServices(Array.isArray(list) ? list : []);
    } catch (e: any) {
      setError(e?.message || 'Unable to load pooja services');
    } finally {
      setLoading(false);
    }
  }, [templeId, selectedCategoryId, search, currentLanguage]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const formatPrice = (s: any) => {
    if (s.pricingModel === 'FREE' || Number(s.basePriceInr) === 0) return 'FREE';
    const suffix = s.pricingModel === 'PER_PARTICIPANT' ? ' / person' : '';
    return `₹${Number(s.basePriceInr).toFixed(2)}${suffix}`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            Poojas & Sevas
          </Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {templeName}
          </Text>
        </View>
      </View>

      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search pooja, archana, abhishekam..."
          placeholderTextColor="#7A8A83"
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={loadData}
        />
      </View>

      {categories.length > 0 && (
        <View style={styles.chipsWrap}>
          <TouchableOpacity
            style={[styles.chip, selectedCategoryId === null && styles.chipActive]}
            onPress={() => setSelectedCategoryId(null)}
          >
            <Text style={[styles.chipText, selectedCategoryId === null && styles.chipTextActive]}>
              All
            </Text>
          </TouchableOpacity>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[styles.chip, selectedCategoryId === cat.id && styles.chipActive]}
              onPress={() => setSelectedCategoryId(cat.id)}
            >
              <Text
                style={[styles.chipText, selectedCategoryId === cat.id && styles.chipTextActive]}
              >
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#C88A2E" />
          <Text style={styles.muted}>Loading published pooja services...</Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={loadData}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={services}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyTitle}>No Published Poojas Found</Text>
              <Text style={styles.muted}>
                The Dharmakartha has not published pooja services for this filter yet.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} onPress={() => onSelectService(item)}>
              <View style={styles.cardTop}>
                <Text style={styles.serviceName}>{item.name}</Text>
                <View style={styles.priceBadge}>
                  <Text style={styles.priceText}>{formatPrice(item)}</Text>
                </View>
              </View>
              {item.deityName ? <Text style={styles.deity}>Deity: {item.deityName}</Text> : null}
              {item.shortDescription ? (
                <Text style={styles.desc} numberOfLines={2}>
                  {item.shortDescription}
                </Text>
              ) : null}
              <View style={styles.metaRow}>
                <Text style={styles.metaText}>⏱ {item.durationMinutes} mins</Text>
                <Text style={styles.metaText}>
                  👥 {item.minParticipants}-{item.maxParticipants} devotees
                </Text>
                <Text style={styles.metaText}>{item.deliveryType}</Text>
              </View>
            </TouchableOpacity>
          )}
        />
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
  backBtn: { paddingVertical: 6, paddingHorizontal: 10, backgroundColor: '#1E3C33', borderRadius: 8 },
  backText: { color: '#F5E4B8', fontWeight: '600', fontSize: 13 },
  headerTitle: { color: '#FFFDF7', fontSize: 18, fontWeight: '700' },
  headerSubtitle: { color: '#D7C49E', fontSize: 12 },
  searchRow: { paddingHorizontal: 16, paddingTop: 12 },
  searchInput: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E5D7B8',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: '#112620',
  },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, paddingTop: 10, gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#EFE6D2',
  },
  chipActive: { backgroundColor: '#112620' },
  chipText: { fontSize: 12, color: '#3F4F48', fontWeight: '600' },
  chipTextActive: { color: '#F5E4B8' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  muted: { color: '#5F6F68', fontSize: 13, marginTop: 8, textAlign: 'center' },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: '#112620' },
  errorText: { color: '#B3261E', fontSize: 14, textAlign: 'center' },
  retryBtn: { marginTop: 12, paddingHorizontal: 18, paddingVertical: 10, backgroundColor: '#112620', borderRadius: 8 },
  retryText: { color: '#FFF', fontWeight: '600' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#EADDC2',
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  serviceName: { flex: 1, fontSize: 16, fontWeight: '700', color: '#112620' },
  priceBadge: { backgroundColor: '#FFF4DC', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: '#E8C57B' },
  priceText: { color: '#8A5600', fontWeight: '700', fontSize: 12 },
  deity: { marginTop: 4, fontSize: 12, color: '#6E5019', fontWeight: '600' },
  desc: { marginTop: 6, fontSize: 13, color: '#4B5B54' },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 10 },
  metaText: { fontSize: 11, color: '#5F6F68', fontWeight: '600' },
});
