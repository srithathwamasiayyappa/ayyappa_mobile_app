import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { ApiService } from '../../../services/api';
import { SupportedLanguage } from '../../../types';

interface Props {
  currentLanguage?: SupportedLanguage;
  onComplete: (accountCompletion?: any) => void;
  onSkip?: () => void;
}

export const CompleteAccountScreen: React.FC<Props> = ({
  currentLanguage = 'en',
  onComplete,
  onSkip,
}) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<any>(null);
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [desiredRole, setDesiredRole] = useState<'CUSTOMER' | 'DHARMA_KARTHA'>('CUSTOMER');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    ApiService.getAccountStatus()
      .then((res) => {
        if (!mounted) return;
        setStatus(res);
        if (res?.fullName) setFullName(res.fullName);
        if (res?.activeRole === 'DHARMA_KARTHA') setDesiredRole('DHARMA_KARTHA');
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const pwStrength =
    password.length === 0
      ? null
      : password.length < 15
        ? { label: `Too short (${password.length}/15 chars)`, color: '#B71C1C' }
        : password.length < 22
          ? { label: 'Good passphrase', color: '#D97706' }
          : { label: 'Strong passphrase', color: '#173D32' };

  const handleSubmit = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!fullName.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (password && password.length < 15) {
      setErrorMsg('Password must be at least 15 characters long.');
      return;
    }
    if (password && password !== confirmPassword) {
      setErrorMsg('Password and Confirm Password do not match.');
      return;
    }

    setSaving(true);
    try {
      const res = await ApiService.completeAccountSetup({
        fullName: fullName.trim(),
        ...(password ? { password, confirmPassword } : {}),
        desiredRole,
        acceptedTerms: true,
        preferredLang: currentLanguage,
      });
      setSuccessMsg('Account setup completed.');
      onComplete(res?.accountCompletion);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to complete account setup.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#173D32" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.eyebrow}>SWAMIYE SARANAM AYYAPPA</Text>
        <Text style={styles.title}>Complete Your Account</Text>
        <Text style={styles.subtitle}>
          Review your verified contact details and optionally set a 15+ character passphrase for quick sign-in.
        </Text>

        {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}
        {successMsg ? <Text style={styles.successText}>{successMsg}</Text> : null}

        <View style={styles.card}>
          <Text style={styles.label}>Full Name *</Text>
          <TextInput
            style={styles.input}
            value={fullName}
            onChangeText={setFullName}
            placeholder="Enter your full name"
            placeholderTextColor="#9A8F7D"
          />

          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Registered Mobile</Text>
            <Text style={styles.statusValue}>
              {status?.phoneNumber || 'Not linked'} {status?.mobileVerified ? '✓ Verified' : '(Not Verified)'}
            </Text>
          </View>

          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Registered Email</Text>
            <Text style={styles.statusValue}>
              {status?.email || 'Not linked'} {status?.emailVerified ? '✓ Verified' : '(Not Verified)'}
            </Text>
          </View>

          {!status?.hasPassword && (
            <>
              <Text style={[styles.label, { marginTop: 14 }]}>Create Password (min 15 characters)</Text>
              <View style={styles.passwordRow}>
                <TextInput
                  style={[styles.input, { flex: 1, marginBottom: 0 }]}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  placeholder="Enter a passphrase (15+ chars)"
                  placeholderTextColor="#9A8F7D"
                />
                <TouchableOpacity onPress={() => setShowPassword((v) => !v)} style={styles.showBtn}>
                  <Text style={styles.showBtnText}>{showPassword ? 'Hide' : 'Show'}</Text>
                </TouchableOpacity>
              </View>
              {pwStrength ? (
                <Text style={[styles.strengthText, { color: pwStrength.color }]}>{pwStrength.label}</Text>
              ) : null}

              <Text style={styles.label}>Confirm Password</Text>
              <TextInput
                style={styles.input}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showPassword}
                placeholder="Re-enter your passphrase"
                placeholderTextColor="#9A8F7D"
              />
            </>
          )}

          <Text style={[styles.label, { marginTop: 10 }]}>Onboarding Role</Text>
          <View style={styles.roleRow}>
            {(['CUSTOMER', 'DHARMA_KARTHA'] as const).map((r) => (
              <TouchableOpacity
                key={r}
                onPress={() => setDesiredRole(r)}
                style={[styles.roleChip, desiredRole === r && styles.roleChipActive]}
              >
                <Text style={[styles.roleChipText, desiredRole === r && styles.roleChipTextActive]}>
                  {r === 'CUSTOMER' ? 'Devotee' : 'Dharma Kartha'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.primaryBtn, saving && { opacity: 0.7 }]}
            onPress={handleSubmit}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#FFFDF8" />
            ) : (
              <Text style={styles.primaryBtnText}>COMPLETE ACCOUNT SETUP</Text>
            )}
          </TouchableOpacity>

          {onSkip && (
            <TouchableOpacity style={styles.skipBtn} onPress={onSkip} disabled={saving}>
              <Text style={styles.skipBtnText}>Continue for Now</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FDF8EC' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { padding: 20 },
  eyebrow: { fontSize: 11, fontWeight: '700', color: '#B07D20', letterSpacing: 1.2, textAlign: 'center' },
  title: { fontSize: 22, fontWeight: '800', color: '#173D32', textAlign: 'center', marginTop: 6 },
  subtitle: { fontSize: 13, color: '#5A4A38', textAlign: 'center', marginTop: 6, marginBottom: 16 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E8D8B5',
  },
  label: { fontSize: 12, fontWeight: '700', color: '#173D32', marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#DFCFA9',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#173D32',
    backgroundColor: '#FFFCF5',
    marginBottom: 12,
  },
  passwordRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  showBtn: { paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#F3EAD4', borderRadius: 10 },
  showBtnText: { fontSize: 12, fontWeight: '700', color: '#173D32' },
  strengthText: { fontSize: 11, fontWeight: '700', marginBottom: 10 },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3EAD4',
  },
  statusLabel: { fontSize: 12, color: '#6E5C45', fontWeight: '600' },
  statusValue: { fontSize: 12, color: '#173D32', fontWeight: '700', flexShrink: 1, textAlign: 'right' },
  roleRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  roleChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DFCFA9',
    alignItems: 'center',
    backgroundColor: '#FFFCF5',
  },
  roleChipActive: { backgroundColor: '#173D32', borderColor: '#173D32' },
  roleChipText: { fontSize: 13, fontWeight: '700', color: '#173D32' },
  roleChipTextActive: { color: '#F7D57F' },
  primaryBtn: {
    backgroundColor: '#173D32',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#FFFDF8', fontSize: 13, fontWeight: '800', letterSpacing: 0.6 },
  skipBtn: { marginTop: 12, alignItems: 'center', paddingVertical: 8 },
  skipBtnText: { color: '#6E5C45', fontSize: 13, fontWeight: '600' },
  errorText: { color: '#B71C1C', fontSize: 12, fontWeight: '700', marginBottom: 10, textAlign: 'center' },
  successText: { color: '#173D32', fontSize: 12, fontWeight: '700', marginBottom: 10, textAlign: 'center' },
});
