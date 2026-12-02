import React, { useState, useEffect } from 'react';
import {
  ActivityIndicator,
  Linking,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { ApiService } from '../../../services/api';

interface Props {
  templeId: number;
  templeName: string;
  onBack: () => void;
}

export const QrScannerScreen: React.FC<Props> = ({
  templeId,
  templeName,
  onBack,
}) => {
  const [permission, requestPermission] = useCameraPermissions();
  const [torchOn, setTorchOn] = useState(false);
  const [scannedLocked, setScannedLocked] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [result, setResult] = useState<{
    ok: boolean;
    title: string;
    detail: string;
    data?: any;
  } | null>(null);

  useEffect(() => {
    return () => {
      setTorchOn(false);
    };
  }, []);

  const submitPassToBackend = async (code: string) => {
    const trimmed = code.trim();
    if (!trimmed || processing) return;

    setScannedLocked(true);
    setProcessing(true);
    setResult(null);
    try {
      const res = await ApiService.dkCheckInQr(templeId, trimmed);
      setResult({
        ok: true,
        title: 'Check-In Successful',
        detail: `Verified by backend • ${res.resourceType} #${res.resourceId} (${res.passCode})`,
        data: res,
      });
    } catch (e: any) {
      setResult({
        ok: false,
        title: 'Check-In Rejected',
        detail: e?.message || 'Invalid, expired, cancelled, unauthorized, or already checked-in pass.',
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleBarcodeScanned = ({ data }: { data: string }) => {
    if (scannedLocked || processing || !data) return;
    submitPassToBackend(data);
  };

  const handleScanNext = () => {
    setResult(null);
    setScannedLocked(false);
    setManualCode('');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>← Close</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Scan Temple Pass</Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {templeName}
          </Text>
        </View>
        {permission?.granted && (
          <TouchableOpacity
            style={[styles.torchBtn, torchOn && styles.torchBtnActive]}
            onPress={() => setTorchOn((v) => !v)}
          >
            <Text style={styles.torchText}>{torchOn ? '🔦 ON' : '🔦'}</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        {!permission ? (
          <View style={styles.stateBox}>
            <ActivityIndicator size="large" color="#C88A2E" />
            <Text style={styles.muted}>Checking camera permissions...</Text>
          </View>
        ) : !permission.granted ? (
          <View style={styles.stateBox}>
            <Text style={styles.stateTitle}>Camera Permission Required</Text>
            <Text style={styles.muted}>
              Allow camera access to scan devotee QR passes, or enter the pass code manually below.
            </Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
              <TouchableOpacity style={styles.cta} onPress={requestPermission}>
                <Text style={styles.ctaText}>Grant Camera Access</Text>
              </TouchableOpacity>
              {!permission.canAskAgain && (
                <TouchableOpacity
                  style={[styles.cta, { backgroundColor: '#6E5019' }]}
                  onPress={() => Linking.openSettings()}
                >
                  <Text style={styles.ctaText}>Open Settings</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ) : (
          <View style={styles.cameraWrap}>
            <CameraView
              style={styles.camera}
              facing="back"
              enableTorch={torchOn}
              barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
              onBarcodeScanned={scannedLocked ? undefined : handleBarcodeScanned}
            />
            <View style={styles.frameOverlay} pointerEvents="none">
              <View style={styles.scanFrame} />
              <Text style={styles.scanHint}>
                Position the devotee&apos;s QR pass inside the scanning frame.
              </Text>
            </View>
          </View>
        )}

        {processing && (
          <View style={styles.resultCard}>
            <ActivityIndicator size="small" color="#112620" />
            <Text style={styles.muted}>Verifying pass with temple backend...</Text>
          </View>
        )}

        {result && (
          <View
            style={[
              styles.resultCard,
              {
                borderColor: result.ok ? '#2E7D32' : '#B3261E',
                backgroundColor: result.ok ? '#F1F8E9' : '#FDEDED',
              },
            ]}
          >
            <Text
              style={[
                styles.resultTitle,
                { color: result.ok ? '#1B5E20' : '#B3261E' },
              ]}
            >
              {result.title}
            </Text>
            <Text style={styles.resultDetail}>{result.detail}</Text>
            <TouchableOpacity style={styles.cta} onPress={handleScanNext}>
              <Text style={styles.ctaText}>
                {result.ok ? 'Scan Next Pass' : 'Retry Scan'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.manualCard}>
          <Text style={styles.manualTitle}>Enter Pass Code Manually</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., SA-QR-..."
            value={manualCode}
            onChangeText={setManualCode}
            autoCapitalize="characters"
          />
          <TouchableOpacity
            style={styles.cta}
            onPress={() => submitPassToBackend(manualCode)}
            disabled={processing || !manualCode.trim()}
          >
            <Text style={styles.ctaText}>Verify &amp; Check In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FBF7EE' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#112620',
    gap: 12,
  },
  backBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#1E3C33',
    borderRadius: 8,
  },
  backText: { color: '#F5E4B8', fontWeight: '600', fontSize: 13 },
  headerTitle: { color: '#FFFDF7', fontSize: 17, fontWeight: '700' },
  headerSubtitle: { color: '#D7C49E', fontSize: 12 },
  torchBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: '#1E3C33',
  },
  torchBtnActive: { backgroundColor: '#C88A2E' },
  torchText: { color: '#FFFDF7', fontWeight: '700', fontSize: 12 },
  body: { padding: 16, gap: 14 },
  stateBox: {
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EADDC2',
    alignItems: 'center',
  },
  stateTitle: { fontSize: 16, fontWeight: '700', color: '#112620', marginBottom: 6 },
  muted: { fontSize: 13, color: '#4B5B54', textAlign: 'center', marginTop: 6 },
  cameraWrap: {
    height: 300,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#000',
    position: 'relative',
  },
  camera: { flex: 1 },
  frameOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  scanFrame: {
    width: 200,
    height: 200,
    borderWidth: 3,
    borderColor: '#F5E4B8',
    borderRadius: 16,
    backgroundColor: 'transparent',
  },
  scanHint: {
    color: '#FFF',
    backgroundColor: 'rgba(17,38,32,0.75)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    fontSize: 12,
    marginTop: 12,
  },
  resultCard: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#EADDC2',
  },
  resultTitle: { fontSize: 16, fontWeight: '800' },
  resultDetail: { fontSize: 13, color: '#112620', marginVertical: 8 },
  manualCard: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EADDC2',
  },
  manualTitle: { fontSize: 15, fontWeight: '700', color: '#112620', marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#E5D7B8',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  cta: {
    backgroundColor: '#112620',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  ctaText: { color: '#F5E4B8', fontWeight: '700', fontSize: 13 },
});
