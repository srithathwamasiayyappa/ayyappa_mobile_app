import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { ApiService } from '../../../services/api';
import { SupportedLanguage } from '../../../types';

interface Props {
  templeId: number;
  serviceId: number;
  initialService?: any;
  currentLanguage: SupportedLanguage;
  onBack: () => void;
  onProceedToBook: (service: any) => void;
}

export const PoojaServiceDetailScreen: React.FC<Props> = ({
  templeId,
  serviceId,
  initialService,
  currentLanguage,
  onBack,
  onProceedToBook,
}) => {
  const [service, setService] = useState<any>(initialService || null);
  const [loading, setLoading] = useState(!initialService);

  useEffect(() => {
    let mounted = true;
    ApiService.getTemplePoojaServiceDetail(templeId, serviceId, currentLanguage)
      .then((res) => {
        if (mounted && res) setService(res);
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [templeId, serviceId, currentLanguage]);

  if (loading && !service) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#C88A2E" />
        </View>
      </SafeAreaView>
    );
  }

  if (!service) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <Text style={styles.title}>Pooja service not found</Text>
          <TouchableOpacity style={styles.cta} onPress={onBack}>
            <Text style={styles.ctaText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const priceDisplay =
    service.pricingModel === 'FREE' || Number(service.basePriceInr) === 0
      ? 'FREE'
      : `₹${Number(service.basePriceInr).toFixed(2)} (${service.pricingModel})`;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {service.name}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.card}>
          <Text style={styles.title}>{service.name}</Text>
          {service.deityName ? <Text style={styles.deity}>Deity: {service.deityName}</Text> : null}
          <Text style={styles.price}>{priceDisplay}</Text>
          {Number(service.additionalChargesInr) > 0 && (
            <Text style={styles.subInfo}>
              Additional Samagri/Service Charges: ₹{Number(service.additionalChargesInr).toFixed(2)}
            </Text>
          )}
          {Number(service.taxRatePercent) > 0 && (
            <Text style={styles.subInfo}>Tax Rate: {Number(service.taxRatePercent)}%</Text>
          )}
          <Text style={styles.subInfo}>
            Duration: {service.durationMinutes} mins • Reporting: {service.reportingTimeMinutes} mins before
          </Text>
          <Text style={styles.subInfo}>
            Participants: {service.minParticipants} to {service.maxParticipants}
          </Text>
          <Text style={styles.subInfo}>
            Approval Mode: {service.requiresApproval ? 'Dharmakartha Approval Required' : 'Instant / Auto-Proceed'}
          </Text>
        </View>

        {service.description ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Description & Significance</Text>
            <Text style={styles.paragraph}>{service.description}</Text>
            {service.significance ? <Text style={styles.paragraph}>{service.significance}</Text> : null}
          </View>
        ) : null}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Devotee Guidelines</Text>
          {service.dressCode ? <Text style={styles.bullet}>• Dress Code: {service.dressCode}</Text> : null}
          {service.arrivalInstructions ? (
            <Text style={styles.bullet}>• Arrival: {service.arrivalInstructions}</Text>
          ) : null}
          {service.materialsIncluded ? (
            <Text style={styles.bullet}>• Temple Provides: {service.materialsIncluded}</Text>
          ) : null}
          {service.materialsRequired ? (
            <Text style={styles.bullet}>• Devotee Brings: {service.materialsRequired}</Text>
          ) : null}
          <Text style={styles.bullet}>
            • Gotram Required: {service.requiresGotram ? 'Yes' : 'Optional'} | Nakshatram:{' '}
            {service.requiresNakshatram ? 'Yes' : 'Optional'}
          </Text>
        </View>

        {(service.cancellationPolicy || service.reschedulingPolicy) && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Cancellation & Rescheduling</Text>
            {service.cancellationPolicy ? (
              <Text style={styles.paragraph}>{service.cancellationPolicy}</Text>
            ) : null}
            {service.reschedulingPolicy ? (
              <Text style={styles.paragraph}>{service.reschedulingPolicy}</Text>
            ) : null}
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.cta} onPress={() => onProceedToBook(service)}>
          <Text style={styles.ctaText}>Select Date & Time Slot →</Text>
        </TouchableOpacity>
      </View>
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
  headerTitle: { flex: 1, color: '#FFFDF7', fontSize: 17, fontWeight: '700' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  body: { padding: 16, paddingBottom: 40, gap: 12 },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EADDC2',
  },
  title: { fontSize: 20, fontWeight: '700', color: '#112620' },
  deity: { marginTop: 4, fontSize: 13, color: '#8A5600', fontWeight: '600' },
  price: { marginTop: 8, fontSize: 18, fontWeight: '800', color: '#1B5E20' },
  subInfo: { marginTop: 4, fontSize: 13, color: '#4B5B54' },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#112620', marginBottom: 6 },
  paragraph: { fontSize: 13, color: '#3F4F48', lineHeight: 20, marginBottom: 4 },
  bullet: { fontSize: 13, color: '#3F4F48', lineHeight: 20 },
  footer: { padding: 16, backgroundColor: '#FFFDF7', borderTopWidth: 1, borderTopColor: '#EADDC2' },
  cta: { backgroundColor: '#112620', paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  ctaText: { color: '#F5E4B8', fontSize: 15, fontWeight: '700' },
});
