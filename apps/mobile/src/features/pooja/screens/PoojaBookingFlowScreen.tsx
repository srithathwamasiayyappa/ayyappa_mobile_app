import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View } from 'react-native';
import { AppAlert } from '../../../components/common/AppAlertModal';
import { ApiService } from '../../../services/api';

interface Props {
  templeId: number;
  service: any;
  currentUser?: any;
  onBack: () => void;
  onBookingComplete: (booking: any) => void;
}

export const PoojaBookingFlowScreen: React.FC<Props> = ({
  templeId,
  service,
  currentUser,
  onBack,
  onBookingComplete,
}) => {
  const [step, setStep] = useState<'slot' | 'participants' | 'review' | 'done'>('slot');
  const [loading, setLoading] = useState(true);
  const [availableDates, setAvailableDates] = useState<any[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [slots, setSlots] = useState<any[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<any | null>(null);
  const [participantCount, setParticipantCount] = useState<number>(
    Math.max(1, service.minParticipants || 1),
  );
  const [participants, setParticipants] = useState<any[]>([
    {
      fullName: currentUser?.fullName || '',
      phoneNumber: currentUser?.phoneNumber || '',
      gotram: '',
      nakshatram: '',
      rashi: '',
      isPrimary: true,
    },
  ]);
  const [sankalpamNote, setSankalpamNote] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [quote, setQuote] = useState<any | null>(null);
  const [holdBooking, setHoldBooking] = useState<any | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [createdBooking, setCreatedBooking] = useState<any | null>(null);

  useEffect(() => {
    setLoading(true);
    ApiService.getTemplePoojaAvailability(templeId, service.id)
      .then((res) => {
        const dates = res?.dates || [];
        setAvailableDates(dates);
        if (dates.length > 0) {
          setSelectedDate(dates[0].date);
        }
      })
      .catch((e) => AppAlert.alert('Error', e?.message || 'Failed to load availability'))
      .finally(() => setLoading(false));
  }, [templeId, service.id]);

  useEffect(() => {
    if (!selectedDate) {
      setSlots([]);
      return;
    }
    ApiService.getTemplePoojaSlots(templeId, service.id, selectedDate)
      .then((list) => setSlots(Array.isArray(list) ? list : []))
      .catch(() => setSlots([]));
  }, [templeId, service.id, selectedDate]);

  useEffect(() => {
    setParticipants((prev) => {
      const next = [...prev];
      while (next.length < participantCount) {
        next.push({
          fullName: '',
          phoneNumber: '',
          gotram: '',
          nakshatram: '',
          rashi: '',
          isPrimary: false,
        });
      }
      return next.slice(0, participantCount);
    });
  }, [participantCount]);

  const handleContinueToParticipants = () => {
    if (!selectedSlot) {
      AppAlert.alert('Select Slot', 'Please select an available time slot.');
      return;
    }
    setStep('participants');
  };

  const handleLoadQuoteAndReview = async () => {
    if (!selectedSlot) return;
    for (let i = 0; i < participants.length; i++) {
      if (!participants[i].fullName?.trim()) {
        AppAlert.alert('Missing Name', `Please enter full name for Participant ${i + 1}.`);
        return;
      }
      if (service.requiresGotram && !participants[i].gotram?.trim()) {
        AppAlert.alert('Gotram Required', `Please enter Gotram for Participant ${i + 1}.`);
        return;
      }
      if (service.requiresNakshatram && !participants[i].nakshatram?.trim()) {
        AppAlert.alert('Nakshatram Required', `Please enter Nakshatram for Participant ${i + 1}.`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const q = await ApiService.quotePoojaBooking({
        templeId,
        serviceId: service.id,
        slotId: selectedSlot.id,
        participantCount,
      });
      setQuote(q);
      // Optionally create a temporary slot hold for 10 mins
      try {
        const hold = await ApiService.holdPoojaSlot({
          templeId,
          serviceId: service.id,
          slotId: selectedSlot.id,
          participantCount,
          idempotencyKey: `hold-${service.id}-${selectedSlot.id}-${Date.now()}`,
        });
        setHoldBooking(hold);
      } catch {
        // Proceed without hold if hold endpoint is disabled
      }
      setStep('review');
    } catch (e: any) {
      AppAlert.alert('Quote Failed', e?.message || 'Unable to compute server quote');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitBooking = async () => {
    if (!termsAccepted) {
      AppAlert.alert('Accept Terms', 'Please accept the booking terms and conditions.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await ApiService.createPoojaBooking({
        templeId,
        serviceId: service.id,
        slotId: selectedSlot.id,
        participantCount,
        idempotencyKey: `book-${service.id}-${selectedSlot.id}-${Date.now()}`,
        holdBookingId: holdBooking?.id,
        participants,
        sankalpamNote: sankalpamNote.trim() || undefined,
        specialInstructions: specialInstructions.trim() || undefined,
        termsAccepted: true,
        expectedTotalAmountInr: quote?.totalAmountInr,
      });
      setCreatedBooking(res);
      setStep('done');
    } catch (e: any) {
      AppAlert.alert('Booking Failed', e?.message || 'Could not submit booking request');
    } finally {
      setSubmitting(false);
    }
  };

  if (step === 'done' && createdBooking) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.doneCard}>
          <Text style={styles.doneBadge}>Saranam Ayyappa</Text>
          <Text style={styles.doneTitle}>
            {createdBooking.status === 'CONFIRMED'
              ? 'Free Pooja Booking Confirmed'
              : 'Advance Pooja Request Submitted'}
          </Text>
          <Text style={styles.refText}>Ref: {createdBooking.bookingReference}</Text>
          <Text style={styles.statusPill}>Status: {createdBooking.status}</Text>
          <Text style={styles.metaLine}>
            Payment State: {createdBooking.paymentStatus} (₹{Number(createdBooking.totalAmountInr).toFixed(2)})
          </Text>
          {createdBooking.paymentStatus === 'UNPAID_PENDING_M5' && (
            <Text style={styles.m5Note}>
              Note: Online/manual payment evidence verification will be enabled in Milestone M5. Your slot is reserved preliminarily.
            </Text>
          )}
          <TouchableOpacity style={styles.cta} onPress={() => onBookingComplete(createdBooking)}>
            <Text style={styles.ctaText}>View My Pooja Bookings</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          Book: {service.name}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        {step === 'slot' && (
          <>
            <Text style={styles.stepTitle}>1. Select Date & Time Slot</Text>
            {loading ? (
              <ActivityIndicator size="large" color="#C88A2E" />
            ) : availableDates.length === 0 ? (
              <Text style={styles.muted}>No upcoming available dates found for this pooja.</Text>
            ) : (
              <>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 10 }}>
                  {availableDates.map((d) => (
                    <TouchableOpacity
                      key={d.date}
                      style={[styles.dateChip, selectedDate === d.date && styles.dateChipActive]}
                      onPress={() => {
                        setSelectedDate(d.date);
                        setSelectedSlot(null);
                      }}
                    >
                      <Text style={[styles.dateChipText, selectedDate === d.date && { color: '#F5E4B8' }]}>
                        {d.date}
                      </Text>
                      <Text style={[styles.dateSub, selectedDate === d.date && { color: '#E0CFA3' }]}>
                        {d.availableSlotsCount} slots
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                <Text style={styles.label}>Available Time Slots</Text>
                {slots.map((slot) => (
                  <TouchableOpacity
                    key={slot.id}
                    disabled={!slot.isBookable}
                    style={[
                      styles.slotCard,
                      selectedSlot?.id === slot.id && styles.slotCardActive,
                      !slot.isBookable && { opacity: 0.45 },
                    ]}
                    onPress={() => setSelectedSlot(slot)}
                  >
                    <Text style={styles.slotTime}>
                      {slot.startTime} - {slot.endTime}
                    </Text>
                    <Text style={styles.slotCap}>
                      {slot.isBookable
                        ? `${slot.remainingBookings} booking(s) left (${slot.remainingParticipants} spots)`
                        : slot.status}
                    </Text>
                  </TouchableOpacity>
                ))}

                <View style={styles.countRow}>
                  <Text style={styles.label}>Participants ({service.minParticipants}-{service.maxParticipants})</Text>
                  <View style={styles.stepper}>
                    <TouchableOpacity
                      style={styles.stepBtn}
                      onPress={() =>
                        setParticipantCount((c) => Math.max(service.minParticipants || 1, c - 1))
                      }
                    >
                      <Text style={styles.stepBtnText}>-</Text>
                    </TouchableOpacity>
                    <Text style={styles.countVal}>{participantCount}</Text>
                    <TouchableOpacity
                      style={styles.stepBtn}
                      onPress={() =>
                        setParticipantCount((c) => Math.min(service.maxParticipants || 5, c + 1))
                      }
                    >
                      <Text style={styles.stepBtnText}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <TouchableOpacity style={styles.cta} onPress={handleContinueToParticipants}>
                  <Text style={styles.ctaText}>Continue to Participant Details →</Text>
                </TouchableOpacity>
              </>
            )}
          </>
        )}

        {step === 'participants' && (
          <>
            <Text style={styles.stepTitle}>2. Sankalpam & Participant Details</Text>
            {participants.map((p, idx) => (
              <View key={idx} style={styles.card}>
                <Text style={styles.subHeader}>Participant {idx + 1}</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Full Name *"
                  value={p.fullName}
                  onChangeText={(v) => {
                    const copy = [...participants];
                    copy[idx] = { ...copy[idx], fullName: v };
                    setParticipants(copy);
                  }}
                />
                <TextInput
                  style={styles.input}
                  placeholder={service.requiresGotram ? 'Gotram *' : 'Gotram (Optional)'}
                  value={p.gotram}
                  onChangeText={(v) => {
                    const copy = [...participants];
                    copy[idx] = { ...copy[idx], gotram: v };
                    setParticipants(copy);
                  }}
                />
                <TextInput
                  style={styles.input}
                  placeholder={service.requiresNakshatram ? 'Nakshatram *' : 'Nakshatram (Optional)'}
                  value={p.nakshatram}
                  onChangeText={(v) => {
                    const copy = [...participants];
                    copy[idx] = { ...copy[idx], nakshatram: v };
                    setParticipants(copy);
                  }}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Rashi (Optional)"
                  value={p.rashi}
                  onChangeText={(v) => {
                    const copy = [...participants];
                    copy[idx] = { ...copy[idx], rashi: v };
                    setParticipants(copy);
                  }}
                />
              </View>
            ))}

            <TextInput
              style={styles.input}
              placeholder="Sankalpam Note / Prayer Intention (Optional)"
              value={sankalpamNote}
              onChangeText={setSankalpamNote}
            />
            <TextInput
              style={styles.input}
              placeholder="Special Instructions (Optional)"
              value={specialInstructions}
              onChangeText={setSpecialInstructions}
            />

            <TouchableOpacity style={styles.cta} onPress={handleLoadQuoteAndReview} disabled={submitting}>
              <Text style={styles.ctaText}>{submitting ? 'Calculating Quote...' : 'Review Server Quote →'}</Text>
            </TouchableOpacity>
          </>
        )}

        {step === 'review' && quote && (
          <>
            <Text style={styles.stepTitle}>3. Review Booking & Pricing</Text>
            <View style={styles.card}>
              <Text style={styles.subHeader}>{quote.serviceName}</Text>
              <Text style={styles.metaLine}>Date: {quote.slotDate}</Text>
              <Text style={styles.metaLine}>Slot: {quote.slotTimeLabel}</Text>
              <Text style={styles.metaLine}>Participants: {quote.participantCount}</Text>
              <View style={styles.divider} />
              <Text style={styles.metaLine}>Base Price: ₹{Number(quote.basePriceInr).toFixed(2)}</Text>
              <Text style={styles.metaLine}>Additional Charges: ₹{Number(quote.additionalChargesInr).toFixed(2)}</Text>
              <Text style={styles.metaLine}>Tax: ₹{Number(quote.taxInr).toFixed(2)}</Text>
              <Text style={styles.totalLine}>Total: ₹{Number(quote.totalAmountInr).toFixed(2)}</Text>
              {!quote.isFreeService && (
                <Text style={styles.m5Note}>
                  Payment collection is deferred to Milestone M5. Submitting creates a preliminary request ({quote.requiresApproval ? 'REQUEST_SUBMITTED' : 'AWAITING_PAYMENT'}).
                </Text>
              )}
            </View>

            <TouchableOpacity
              style={styles.termsRow}
              onPress={() => setTermsAccepted((v) => !v)}
            >
              <Text style={styles.checkbox}>{termsAccepted ? '☑' : '☐'}</Text>
              <Text style={styles.termsText}>
                I accept the temple pooja guidelines, reporting time, and cancellation policy.
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.cta} onPress={handleSubmitBooking} disabled={submitting}>
              <Text style={styles.ctaText}>{submitting ? 'Submitting...' : 'Submit Booking Request'}</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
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
  body: { padding: 16, paddingBottom: 40 },
  stepTitle: { fontSize: 18, fontWeight: '700', color: '#112620', marginBottom: 8 },
  label: { fontSize: 14, fontWeight: '600', color: '#112620', marginTop: 10, marginBottom: 6 },
  muted: { color: '#5F6F68', fontSize: 13 },
  dateChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#FFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#EADDC2',
    marginRight: 8,
  },
  dateChipActive: { backgroundColor: '#112620', borderColor: '#112620' },
  dateChipText: { fontWeight: '700', color: '#112620', fontSize: 13 },
  dateSub: { fontSize: 11, color: '#5F6F68' },
  slotCard: {
    backgroundColor: '#FFF',
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#EADDC2',
    marginBottom: 8,
  },
  slotCardActive: { borderColor: '#C88A2E', backgroundColor: '#FFF8E6' },
  slotTime: { fontSize: 15, fontWeight: '700', color: '#112620' },
  slotCap: { fontSize: 12, color: '#5F6F68', marginTop: 2 },
  countRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 14 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepBtn: { width: 34, height: 34, borderRadius: 8, backgroundColor: '#112620', alignItems: 'center', justifyContent: 'center' },
  stepBtnText: { color: '#F5E4B8', fontSize: 18, fontWeight: '700' },
  countVal: { fontSize: 16, fontWeight: '700', color: '#112620' },
  card: { backgroundColor: '#FFF', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#EADDC2', marginBottom: 12 },
  subHeader: { fontSize: 15, fontWeight: '700', color: '#112620', marginBottom: 8 },
  input: {
    backgroundColor: '#FFFDF7',
    borderWidth: 1,
    borderColor: '#E5D7B8',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
    fontSize: 14,
  },
  divider: { height: 1, backgroundColor: '#EADDC2', marginVertical: 8 },
  metaLine: { fontSize: 13, color: '#3F4F48', marginBottom: 3 },
  totalLine: { fontSize: 17, fontWeight: '800', color: '#1B5E20', marginTop: 6 },
  m5Note: { marginTop: 8, fontSize: 12, color: '#8A5600', backgroundColor: '#FFF6DF', padding: 8, borderRadius: 8 },
  termsRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  checkbox: { fontSize: 20, color: '#112620' },
  termsText: { flex: 1, fontSize: 13, color: '#3F4F48' },
  cta: { backgroundColor: '#112620', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  ctaText: { color: '#F5E4B8', fontSize: 15, fontWeight: '700' },
  doneCard: { margin: 20, padding: 20, backgroundColor: '#FFF', borderRadius: 16, borderWidth: 1, borderColor: '#EADDC2' },
  doneBadge: { fontSize: 12, fontWeight: '700', color: '#C88A2E', textTransform: 'uppercase' },
  doneTitle: { fontSize: 20, fontWeight: '800', color: '#112620', marginTop: 6 },
  refText: { fontSize: 15, fontWeight: '700', color: '#3F4F48', marginTop: 8 },
  statusPill: { marginTop: 8, fontSize: 13, fontWeight: '700', color: '#1B5E20' },
});
