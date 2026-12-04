import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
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
import { FirebasePhoneAuthService } from '../../../services/firebasePhoneAuth';
import { Toast } from '../../../components/common/Toast';

interface Props {
  currentUser?: any;
  userRole?: 'DEVOTEE' | 'DHARMA_KARTHA' | 'CUSTOMER';
  onBack: () => void;
  onSecurityUpdated?: () => void;
}

const ANDROID_TOP_INSET = Platform.OS === 'android' ? Math.max(StatusBar.currentHeight || 0, 36) : 0;

export const SecurityCenterScreen: React.FC<Props> = ({
  currentUser,
  userRole,
  onBack,
  onSecurityUpdated,
}) => {
  const isDharmaKartha = userRole === 'DHARMA_KARTHA' || currentUser?.role === 'DHARMA_KARTHA';
  const [loading, setLoading] = useState(true);
  const [accountStatus, setAccountStatus] = useState<any>(null);

  // Mobile (Mandatory)
  const [mobileInput, setMobileInput] = useState(currentUser?.phoneNumber || currentUser?.phone || '');
  const [mobileOtp, setMobileOtp] = useState('');
  const [mobileStep, setMobileStep] = useState<'IDLE' | 'OTP'>('IDLE');

  // Email (Optional)
  const [emailInput, setEmailInput] = useState(currentUser?.email || '');
  const [emailOtp, setEmailOtp] = useState('');
  const [emailStep, setEmailStep] = useState<'IDLE' | 'OTP'>('IDLE');

  // Password (Update requires either verified Mobile or Email)
  const [pwOtp, setPwOtp] = useState('');
  const [pwOtpStep, setPwOtpStep] = useState<'IDLE' | 'OTP' | 'VERIFIED'>('IDLE');
  const [pwChannel, setPwChannel] = useState<'MOBILE' | 'EMAIL'>('EMAIL');
  const [pwEmailInput, setPwEmailInput] = useState(currentUser?.email || '');
  const [pwMobileInput, setPwMobileInput] = useState(currentUser?.phoneNumber || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [busy, setBusy] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success');
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', (e) => {
      setKeyboardHeight(e.endCoordinates?.height || 0);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const loadAccountStatus = useCallback(async () => {
    try {
      const st = await ApiService.getAccountStatus();
      setAccountStatus((prev: any) => ({
        ...(prev || {}),
        ...(st || {}),
        emailVerified: Boolean(
          st?.emailVerified || (prev?.emailVerified && prev?.email && prev?.email === st?.email),
        ),
        mobileVerified: Boolean(
          st?.mobileVerified ||
            (prev?.mobileVerified && prev?.phoneNumber && prev?.phoneNumber === st?.phoneNumber),
        ),
      }));
      if (st?.email) {
        setEmailInput(st.email);
        setPwEmailInput(st.email);
      }
      if (st?.phoneNumber) {
        setMobileInput(st.phoneNumber);
        setPwMobileInput(st.phoneNumber);
      }
    } catch {
      // Keep initial currentUser values if status fetch fails
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAccountStatus();
  }, [loadAccountStatus]);

  const showNotice = (text: string, type: 'success' | 'error' = 'success') => {
    const normalized = /authentication token required|unauthorized|401/i.test(text)
      ? 'Session not active. Please log out and sign in again to verify.'
      : text;
    setToastVisible(false);
    setTimeout(() => {
      setToastMessage(normalized);
      setToastType(type);
      setToastVisible(true);
    }, 30);
  };

  const cleanMobile10 = mobileInput.replace(/[^0-9]/g, '').slice(-10);
  const cleanPwMobile10 = (pwMobileInput || mobileInput).replace(/[^0-9]/g, '').slice(-10);
  const activeEmailForPw = String(pwEmailInput || accountStatus?.email || emailInput || '').trim();
  const isMobileVerified = Boolean(accountStatus?.mobileVerified);
  const isEmailVerified = Boolean(accountStatus?.emailVerified);
  const hasVerifiedContact = isMobileVerified || isEmailVerified;
  const isAccountSecured = isDharmaKartha ? (isMobileVerified && isEmailVerified) : hasVerifiedContact;
  const hasPassword = Boolean(accountStatus?.hasPassword);

  const handleSendMobileOtp = async () => {
    if (cleanMobile10.length < 10) {
      showNotice('Please enter a valid 10-digit mobile number.', 'error');
      return;
    }
    setBusy(true);
    try {
      if (FirebasePhoneAuthService.isNativeAvailable()) {
        try {
          await FirebasePhoneAuthService.sendPhoneOtp(`+91${cleanMobile10}`);
        } catch (fbErr: any) {
          try {
            await ApiService.requestMobileLinkOtp(cleanMobile10);
          } catch {
            throw fbErr;
          }
        }
      } else {
        await ApiService.requestMobileLinkOtp(cleanMobile10);
      }
      setMobileStep('OTP');
      showNotice(`Verification OTP sent to +91 ${cleanMobile10}.`);
    } catch (e: any) {
      showNotice(e?.message || 'Failed to send mobile OTP.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyMobileOtp = async () => {
    if (mobileOtp.trim().length !== 6) {
      showNotice('Please enter the 6-digit mobile OTP.', 'error');
      return;
    }
    setBusy(true);
    try {
      let res: any;
      if (FirebasePhoneAuthService.hasActiveSession()) {
        const fbResult = await FirebasePhoneAuthService.confirmOtp(mobileOtp.trim());
        res = await ApiService.verifyMobileLink(cleanMobile10, mobileOtp.trim(), fbResult.idToken);
      } else {
        res = await ApiService.verifyMobileLink(cleanMobile10, mobileOtp.trim());
      }
      const verifiedPhone = res?.verifiedMobile || res?.phoneNumber || `+91${cleanMobile10}`;
      setMobileStep('IDLE');
      setMobileOtp('');
      setMobileInput(verifiedPhone);
      setAccountStatus((prev: any) => ({
        ...(prev || {}),
        phoneNumber: verifiedPhone,
        mobileVerified: Boolean(res?.mobileVerified ?? res?.verified ?? true),
        dynamicKey: res?.dynamicKey || prev?.dynamicKey,
        verifiedKycOtp: res?.verifiedKycOtp || res?.verifiedOtp || prev?.verifiedKycOtp,
      }));
      await loadAccountStatus();
      onSecurityUpdated?.();
      showNotice('Mobile number verified successfully.');
    } catch (e: any) {
      showNotice(e?.message || 'Invalid mobile OTP.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleSendEmailOtp = async () => {
    const trimmed = emailInput.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      showNotice('Please enter a valid email address.', 'error');
      return;
    }
    setBusy(true);
    try {
      await ApiService.requestEmailLinkOtp(trimmed);
      setEmailStep('OTP');
      showNotice('Verification OTP sent to your email address.');
    } catch (e: any) {
      showNotice(e?.message || 'Failed to send email OTP.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyEmailOtp = async () => {
    if (emailOtp.trim().length !== 6) {
      showNotice('Please enter the 6-digit email OTP.', 'error');
      return;
    }
    setBusy(true);
    try {
      const res = await ApiService.verifyEmailLink(emailInput.trim(), emailOtp.trim());
      const verifiedEmailVal = res?.verifiedEmail || res?.email || emailInput.trim().toLowerCase();
      setEmailStep('IDLE');
      setEmailOtp('');
      setEmailInput(verifiedEmailVal);
      setAccountStatus((prev: any) => ({
        ...(prev || {}),
        email: verifiedEmailVal,
        emailVerified: Boolean(res?.emailVerified ?? res?.verified ?? true),
        dynamicKey: res?.dynamicKey || prev?.dynamicKey,
        verifiedKycOtp: res?.verifiedKycOtp || res?.verifiedOtp || prev?.verifiedKycOtp,
      }));
      await loadAccountStatus();
      onSecurityUpdated?.();
      showNotice('Email address verified and linked.');
    } catch (e: any) {
      showNotice(e?.message || 'Invalid email OTP.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleRequestPasswordOtp = async (overrideChannel?: 'MOBILE' | 'EMAIL') => {
    const targetChannel = overrideChannel || pwChannel;
    const identifier = targetChannel === 'MOBILE' ? cleanPwMobile10 : activeEmailForPw;
    if (targetChannel === 'MOBILE' && cleanPwMobile10.length < 10) {
      showNotice('Please enter a valid 10-digit mobile number.', 'error');
      return;
    }
    if (targetChannel === 'EMAIL' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(activeEmailForPw)) {
      showNotice('Please enter a valid email address.', 'error');
      return;
    }
    setBusy(true);
    try {
      const res = await ApiService.requestPasswordUpdateOtp(targetChannel, identifier);
      setPwChannel(targetChannel);
      setPwOtpStep('OTP');
      setPwOtp('');
      const baseMsg =
        targetChannel === 'MOBILE'
          ? `Mobile OTP sent to +91 ${cleanPwMobile10}.`
          : `Email OTP sent to ${activeEmailForPw}.`;
      showNotice(res?.demoOtp ? `${baseMsg} (Demo OTP: ${res.demoOtp})` : baseMsg);
    } catch (e: any) {
      showNotice(e?.message || 'Failed to send OTP for password.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyPasswordOtp = async () => {
    if (pwOtp.trim().length !== 6) {
      showNotice('Please enter the 6-digit OTP code.', 'error');
      return;
    }
    const identifier = pwChannel === 'MOBILE' ? cleanPwMobile10 : activeEmailForPw;
    setBusy(true);
    try {
      await ApiService.verifyPasswordUpdateOtp(pwChannel, pwOtp.trim(), identifier);
      setPwOtpStep('VERIFIED');
      setPwOtp('');
      await loadAccountStatus();
      showNotice(`${pwChannel === 'EMAIL' ? 'Email' : 'Mobile'} OTP verified. Enter your new password below.`);
    } catch (e: any) {
      showNotice(e?.message || 'Invalid or expired OTP.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveOrUpdatePassword = async () => {
    if (pwOtpStep !== 'VERIFIED') {
      showNotice('Please verify your Email or Mobile OTP first.', 'error');
      return;
    }
    if (!password || password.length < 8) {
      showNotice('Password must be at least 8 characters long.', 'error');
      return;
    }
    if (password !== confirmPassword) {
      showNotice('Password and Confirm Password do not match.', 'error');
      return;
    }

    setBusy(true);
    try {
      await ApiService.saveVerifiedPassword(password, confirmPassword);
      setPassword('');
      setConfirmPassword('');
      setPwOtp('');
      setPwOtpStep('IDLE');
      await loadAccountStatus();
      onSecurityUpdated?.();
      showNotice(hasPassword ? 'Password updated successfully.' : 'Password created successfully.');
    } catch (e: any) {
      showNotice(e?.message || 'Failed to save password.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Toast
        visible={toastVisible}
        message={toastMessage}
        type={toastType}
        onHide={() => setToastVisible(false)}
      />
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Security Center</Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#112620" />
        </View>
      ) : (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={[
              styles.body,
              { paddingBottom: Math.max(32, keyboardHeight + 28) },
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
          {/* Security Overview Summary Card */}
          <View style={styles.summaryCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.summaryTitle}>Account Protection</Text>
              <Text style={styles.summarySub}>
                {isAccountSecured
                  ? isDharmaKartha
                    ? 'Your mandatory mobile and email verifications are active.'
                    : 'Your mandatory mobile verification is active.'
                  : isDharmaKartha
                    ? 'Verify both mobile number and email with OTP to secure your Dharma Kartha account.'
                    : 'Verify your mobile number with OTP to secure your account.'}
              </Text>
            </View>
            <View
              style={[
                styles.summaryPill,
                isAccountSecured ? styles.summaryPillOk : styles.summaryPillWarn,
              ]}
            >
              <Text
                style={[
                  styles.summaryPillText,
                  isAccountSecured ? styles.summaryPillTextOk : styles.summaryPillTextWarn,
                ]}
              >
                {isAccountSecured ? 'Secured' : 'Action Needed'}
              </Text>
            </View>
          </View>

          {/* 1. Mobile Number (Mandatory OTP Verification) */}
          <View style={[styles.card, !isMobileVerified && styles.cardHighlight]}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.titleWithTag}>
                <Text style={styles.cardTitle}>Mobile Number</Text>
                <View style={styles.mandatoryTag}>
                  <Text style={styles.mandatoryTagText}>Mandatory</Text>
                </View>
              </View>
              <View
                style={[
                  styles.statusBadge,
                  isMobileVerified ? styles.statusBadgeVerified : styles.statusBadgeRequired,
                ]}
              >
                <Text
                  style={[
                    styles.statusBadgeText,
                    isMobileVerified ? styles.statusTextVerified : styles.statusTextRequired,
                  ]}
                >
                  {isMobileVerified ? '✓ Verified' : 'Verify via OTP'}
                </Text>
              </View>
            </View>

            <Text style={styles.helperText}>
              Required for login, password recovery &amp; pooja booking updates.
            </Text>

            {isMobileVerified && cleanMobile10.length === 10 && (
              <View style={styles.verifiedInfoBox}>
                <Text style={styles.verifiedInfoText}>
                  ✓ Verified Mobile: +91 {cleanMobile10}
                </Text>
              </View>
            )}

            <View style={styles.inlineRow}>
              <View style={styles.countryPrefix}>
                <Text style={styles.countryPrefixText}>+91</Text>
              </View>
              <TextInput
                style={[styles.input, { flex: 1, marginBottom: 0 }]}
                value={cleanMobile10}
                onChangeText={(v) => setMobileInput(v.replace(/[^0-9]/g, '').slice(0, 10))}
                placeholder="10-digit mobile number"
                placeholderTextColor="#9A8F7D"
                keyboardType="phone-pad"
                maxLength={10}
              />
              <TouchableOpacity
                disabled={busy}
                onPress={handleSendMobileOtp}
                style={styles.actionBtn}
              >
                <Text style={styles.actionBtnText}>
                  {isMobileVerified ? 'Change' : 'Send OTP'}
                </Text>
              </TouchableOpacity>
            </View>

            {mobileStep === 'OTP' && (
              <View style={[styles.inlineRow, { marginTop: 6 }]}>
                <TextInput
                  style={[styles.input, { flex: 1, marginBottom: 0 }]}
                  value={mobileOtp}
                  onChangeText={setMobileOtp}
                  placeholder="Enter 6-digit Mobile OTP"
                  placeholderTextColor="#9A8F7D"
                  keyboardType="number-pad"
                  maxLength={6}
                />
                <TouchableOpacity
                  disabled={busy}
                  onPress={handleVerifyMobileOtp}
                  style={styles.confirmBtn}
                >
                  <Text style={styles.confirmBtnText}>Verify OTP</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* 2. Email Address (Mandatory for Dharma Kartha, Optional for Customer) */}
          <View style={[styles.card, isDharmaKartha && !isEmailVerified && styles.cardHighlight]}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.titleWithTag}>
                <Text style={styles.cardTitle}>Email Address</Text>
                <View style={isDharmaKartha ? styles.mandatoryTag : styles.optionalTag}>
                  <Text style={isDharmaKartha ? styles.mandatoryTagText : styles.optionalTagText}>
                    {isDharmaKartha ? 'Mandatory' : 'Optional'}
                  </Text>
                </View>
              </View>
              <View
                style={[
                  styles.statusBadge,
                  isEmailVerified
                    ? styles.statusBadgeVerified
                    : isDharmaKartha
                      ? styles.statusBadgeRequired
                      : styles.statusBadgeOptional,
                ]}
              >
                <Text
                  style={[
                    styles.statusBadgeText,
                    isEmailVerified
                      ? styles.statusTextVerified
                      : isDharmaKartha
                        ? styles.statusTextRequired
                        : styles.statusTextOptional,
                  ]}
                >
                  {isEmailVerified ? '✓ Verified' : isDharmaKartha ? 'Verify via OTP' : 'Optional'}
                </Text>
              </View>
            </View>

            <Text style={styles.helperText}>
              {isDharmaKartha
                ? 'Mandatory for Dharma Kartha temple verification, payouts & receipts.'
                : 'Optional — link an email for receipts and account recovery.'}
            </Text>

            {isEmailVerified && Boolean(accountStatus?.email || emailInput.trim()) && (
              <View style={styles.verifiedInfoBox}>
                <Text style={styles.verifiedInfoText}>
                  ✓ Verified Email: {accountStatus?.email || emailInput.trim()}
                </Text>
              </View>
            )}

            <View style={styles.inlineRow}>
              <TextInput
                style={[styles.input, { flex: 1, marginBottom: 0 }]}
                value={emailInput}
                onChangeText={setEmailInput}
                placeholder={isDharmaKartha ? 'Enter email address' : 'you@example.com (Optional)'}
                placeholderTextColor="#9A8F7D"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity
                disabled={busy}
                onPress={handleSendEmailOtp}
                style={styles.actionBtn}
              >
                <Text style={styles.actionBtnText}>
                  {isEmailVerified ? 'Change' : 'Verify'}
                </Text>
              </TouchableOpacity>
            </View>

            {emailStep === 'OTP' && (
              <View style={[styles.inlineRow, { marginTop: 6 }]}>
                <TextInput
                  style={[styles.input, { flex: 1, marginBottom: 0 }]}
                  value={emailOtp}
                  onChangeText={setEmailOtp}
                  placeholder="Enter 6-digit Email OTP"
                  placeholderTextColor="#9A8F7D"
                  keyboardType="number-pad"
                  maxLength={6}
                />
                <TouchableOpacity
                  disabled={busy}
                  onPress={handleVerifyEmailOtp}
                  style={styles.confirmBtn}
                >
                  <Text style={styles.confirmBtnText}>Confirm</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* 3. Create / Update Password (Two explicit OTP options: Email or Mobile) */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardTitle}>
                {hasPassword ? 'Update Password' : 'Create Password'}
              </Text>
              {pwOtpStep === 'VERIFIED' && (
                <TouchableOpacity onPress={() => setShowPassword((v) => !v)}>
                  <Text style={styles.toggleText}>{showPassword ? 'Hide' : 'Show'}</Text>
                </TouchableOpacity>
              )}
            </View>

            <Text style={styles.helperText}>
              {pwOtpStep === 'VERIFIED'
                ? 'OTP verified. Enter your new password below.'
                : 'Choose Email OTP or Mobile Number OTP to verify before setting your password.'}
            </Text>

            {pwOtpStep !== 'VERIFIED' ? (
              <>
                <View style={styles.pwChannelRow}>
                  <TouchableOpacity
                    disabled={busy}
                    onPress={() => {
                      setPwChannel('EMAIL');
                      setPwOtpStep('IDLE');
                      setPwOtp('');
                    }}
                    style={[
                      styles.pwChannelPill,
                      pwChannel === 'EMAIL' && styles.pwChannelPillActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.pwChannelPillText,
                        pwChannel === 'EMAIL' && styles.pwChannelPillTextActive,
                      ]}
                    >
                      📧 Email OTP
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    disabled={busy}
                    onPress={() => {
                      setPwChannel('MOBILE');
                      setPwOtpStep('IDLE');
                      setPwOtp('');
                    }}
                    style={[
                      styles.pwChannelPill,
                      pwChannel === 'MOBILE' && styles.pwChannelPillActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.pwChannelPillText,
                        pwChannel === 'MOBILE' && styles.pwChannelPillTextActive,
                      ]}
                    >
                      📱 Mobile OTP
                    </Text>
                  </TouchableOpacity>
                </View>

                {pwChannel === 'EMAIL' ? (
                  <>
                    <Text style={styles.fieldLabel}>Email Address</Text>
                    <View style={styles.inlineRow}>
                      <TextInput
                        style={[styles.input, { flex: 1, marginBottom: 0 }]}
                        value={pwEmailInput}
                        onChangeText={setPwEmailInput}
                        placeholder="you@example.com"
                        placeholderTextColor="#9A8F7D"
                        keyboardType="email-address"
                        autoCapitalize="none"
                      />
                      <TouchableOpacity
                        disabled={busy}
                        onPress={() => handleRequestPasswordOtp('EMAIL')}
                        style={styles.actionBtn}
                      >
                        <Text style={styles.actionBtnText}>
                          {pwOtpStep === 'OTP' ? 'Resend' : 'Send OTP'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </>
                ) : (
                  <>
                    <Text style={styles.fieldLabel}>Mobile Number (+91)</Text>
                    <View style={styles.inlineRow}>
                      <TextInput
                        style={[styles.input, { flex: 1, marginBottom: 0 }]}
                        value={pwMobileInput}
                        onChangeText={setPwMobileInput}
                        placeholder="Enter 10-digit mobile number"
                        placeholderTextColor="#9A8F7D"
                        keyboardType="phone-pad"
                        maxLength={14}
                      />
                      <TouchableOpacity
                        disabled={busy}
                        onPress={() => handleRequestPasswordOtp('MOBILE')}
                        style={styles.actionBtn}
                      >
                        <Text style={styles.actionBtnText}>
                          {pwOtpStep === 'OTP' ? 'Resend' : 'Send OTP'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </>
                )}

                {pwOtpStep === 'OTP' && (
                  <View style={[styles.inlineRow, { marginTop: 10 }]}>
                    <TextInput
                      style={[styles.input, { flex: 1, marginBottom: 0 }]}
                      value={pwOtp}
                      onChangeText={setPwOtp}
                      placeholder={`Enter 6-digit ${pwChannel === 'MOBILE' ? 'Mobile' : 'Email'} OTP`}
                      placeholderTextColor="#9A8F7D"
                      keyboardType="number-pad"
                      maxLength={6}
                    />
                    <TouchableOpacity
                      disabled={busy}
                      onPress={handleVerifyPasswordOtp}
                      style={styles.confirmBtn}
                    >
                      <Text style={styles.confirmBtnText}>Verify OTP</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </>
            ) : (
              <>
                <View style={[styles.verifiedBanner, { marginBottom: 10 }]}>
                  <Text style={styles.verifiedBannerText}>
                    ✓ Verified via {pwChannel === 'EMAIL' ? `Email (${activeEmailForPw})` : `Mobile (+91 ${cleanPwMobile10})`}
                  </Text>
                </View>

                <Text style={styles.fieldLabel}>Password</Text>
                <TextInput
                  style={styles.input}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  placeholder="Enter password (min 8 characters)"
                  placeholderTextColor="#9A8F7D"
                />

                <Text style={styles.fieldLabel}>Confirm Password</Text>
                <TextInput
                  style={styles.input}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showPassword}
                  placeholder="Re-enter password"
                  placeholderTextColor="#9A8F7D"
                />

                <TouchableOpacity
                  disabled={busy}
                  onPress={handleSaveOrUpdatePassword}
                  style={styles.primaryBtn}
                >
                  <Text style={styles.primaryBtnText}>
                    {hasPassword ? 'Update Password' : 'Save Password'}
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>

          {/* 4. Linked Login Methods & Session Security */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Linked Login Methods &amp; Sessions</Text>
            <Text style={styles.mutedText}>
              Google: {accountStatus?.googleLinked ? 'Connected' : 'Not connected'} • Apple:{' '}
              {accountStatus?.appleLinked ? 'Connected' : 'Not connected'}
            </Text>
            <TouchableOpacity
              disabled={busy}
              onPress={async () => {
                setBusy(true);
                try {
                  await ApiService.logoutAllSessions();
                  showNotice('Logged out from all devices.');
                } catch (e: any) {
                  showNotice(e?.message || 'Failed to log out from all devices.', 'error');
                } finally {
                  setBusy(false);
                }
              }}
              style={styles.dangerOutlineBtn}
            >
              <Text style={styles.dangerOutlineText}>Logout from All Devices</Text>
            </TouchableOpacity>
          </View>
          </ScrollView>
        </KeyboardAvoidingView>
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
  backText: { color: '#F5E4B8', fontWeight: '700', fontSize: 13 },
  headerTitle: { flex: 1, color: '#FFFDF7', fontSize: 16.5, fontWeight: '700' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  body: { padding: 14, gap: 12, paddingBottom: 32 },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#112620',
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },
  summaryTitle: { color: '#FFFDF7', fontSize: 14.5, fontWeight: '800' },
  summarySub: { color: '#D7E5DD', fontSize: 11.5, fontWeight: '600', marginTop: 2 },
  summaryPill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 14 },
  summaryPillOk: { backgroundColor: '#1F6F50' },
  summaryPillWarn: { backgroundColor: '#C88A2E' },
  summaryPillText: { fontSize: 11, fontWeight: '800' },
  summaryPillTextOk: { color: '#FFFFFF' },
  summaryPillTextWarn: { color: '#112620' },
  feedbackBanner: {
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
  },
  feedbackSuccess: { backgroundColor: '#EAF4EF', borderColor: '#B7DFC9' },
  feedbackError: { backgroundColor: '#FDECEC', borderColor: '#F5C2C2' },
  feedbackText: { fontSize: 12.5, fontWeight: '700' },
  feedbackSuccessText: { color: '#114A35' },
  feedbackErrorText: { color: '#9B1C1C' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#EADDC2',
    gap: 8,
  },
  cardHighlight: {
    borderColor: '#C88A2E',
    borderWidth: 1.5,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  titleWithTag: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
  cardTitle: { fontSize: 14.5, fontWeight: '800', color: '#112620' },
  mandatoryTag: {
    backgroundColor: '#FDECEC',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  mandatoryTagText: { color: '#B91C1C', fontSize: 10, fontWeight: '800' },
  optionalTag: {
    backgroundColor: '#F3EFE6',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  optionalTagText: { color: '#6B5441', fontSize: 10, fontWeight: '700' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  statusBadgeVerified: { backgroundColor: '#EAF4EF' },
  statusBadgeRequired: { backgroundColor: '#FFF5DE' },
  statusBadgeOptional: { backgroundColor: '#F3EFE6' },
  statusBadgeText: { fontSize: 11, fontWeight: '700' },
  statusTextVerified: { color: '#114A35' },
  statusTextRequired: { color: '#8A5600' },
  statusTextOptional: { color: '#5F6F68' },
  verifiedInfoBox: {
    backgroundColor: '#EAF4EF',
    borderWidth: 1,
    borderColor: '#B8DEC9',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  verifiedInfoText: { fontSize: 12.5, fontWeight: '700', color: '#114A35' },
  helperText: { fontSize: 11.5, color: '#5F6F68', fontWeight: '600' },
  inlineRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  countryPrefix: {
    backgroundColor: '#F4EFE4',
    borderWidth: 1,
    borderColor: '#E5D7B8',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  countryPrefixText: { fontSize: 13.5, fontWeight: '800', color: '#112620' },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: '#173D32', marginTop: 2 },
  input: {
    borderWidth: 1,
    borderColor: '#E5D7B8',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    fontWeight: '700',
    color: '#112620',
    backgroundColor: '#FFFEFA',
  },
  actionBtn: {
    backgroundColor: '#173D32',
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 10,
  },
  actionBtnText: { color: '#F7D57F', fontSize: 12, fontWeight: '800' },
  confirmBtn: {
    backgroundColor: '#D84315',
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 10,
  },
  confirmBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  resendBtn: {
    backgroundColor: '#EFE6D2',
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 10,
  },
  resendBtnText: { color: '#112620', fontSize: 12, fontWeight: '800' },
  toggleText: { fontSize: 12, fontWeight: '700', color: '#B07D20' },
  primaryBtn: {
    backgroundColor: '#112620',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 4,
  },
  primaryBtnText: { color: '#F5E4B8', fontSize: 13.5, fontWeight: '800' },
  mutedText: { fontSize: 12.5, color: '#5F6F68', fontWeight: '600' },
  dangerOutlineBtn: {
    borderWidth: 1,
    borderColor: '#B91C1C',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 4,
  },
  dangerOutlineText: { color: '#B91C1C', fontSize: 12.5, fontWeight: '800' },
  pwChannelRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  pwChannelPill: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DFD2B5',
    backgroundColor: '#FFFDF7',
    alignItems: 'center',
  },
  pwChannelPillActive: {
    backgroundColor: '#112620',
    borderColor: '#112620',
  },
  pwChannelPillText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#112620',
  },
  pwChannelPillTextActive: {
    color: '#F5E4B8',
  },
  verifiedBanner: {
    backgroundColor: '#EAF5EE',
    borderWidth: 1,
    borderColor: '#B8DEC6',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  verifiedBannerText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#17593A',
  },
});
