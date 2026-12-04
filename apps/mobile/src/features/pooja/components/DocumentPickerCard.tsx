import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppAlert } from '../../../components/common/AppAlertModal';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';

export interface PickedDocument {
  base64Data: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  previewUri?: string;
}

interface Props {
  label: string;
  value: PickedDocument | null;
  onChange: (doc: PickedDocument | null) => void;
}

async function uriToBase64DataUrl(uri: string, fallbackMime: string): Promise<string> {
  const response = await fetch(uri);
  const blob = await response.blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read selected file'));
    reader.readAsDataURL(blob);
  });
}

export const DocumentPickerCard: React.FC<Props> = ({ label, value, onChange }) => {
  const handleCamera = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      AppAlert.alert('Permission Denied', 'Camera permission is needed to capture a document.');
      return;
    }
    const res = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      base64: true,
      quality: 0.8,
    });
    if (!res.canceled && res.assets?.[0]?.base64) {
      const a = res.assets[0];
      const b64 = a.base64 ?? '';
      const mime = a.mimeType || 'image/jpeg';
      onChange({
        base64Data: `data:${mime};base64,${b64}`,
        fileName: a.fileName || `capture-${Date.now()}.jpg`,
        mimeType: mime,
        sizeBytes: a.fileSize || Math.round((b64.length * 3) / 4),
        previewUri: a.uri,
      });
    }
  };

  const handleGallery = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      base64: true,
      quality: 0.8,
    });
    if (!res.canceled && res.assets?.[0]?.base64) {
      const a = res.assets[0];
      const b64 = a.base64 ?? '';
      const mime = a.mimeType || 'image/jpeg';
      onChange({
        base64Data: `data:${mime};base64,${b64}`,
        fileName: a.fileName || `image-${Date.now()}.jpg`,
        mimeType: mime,
        sizeBytes: a.fileSize || Math.round((b64.length * 3) / 4),
        previewUri: a.uri,
      });
    }
  };

  const handlePdfPick = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });
      if (!res.canceled && res.assets?.[0]) {
        const a = res.assets[0];
        const mime = a.mimeType || 'application/pdf';
        const dataUrl = await uriToBase64DataUrl(a.uri, mime);
        onChange({
          base64Data: dataUrl,
          fileName: a.name || `document-${Date.now()}.pdf`,
          mimeType: mime,
          sizeBytes: a.size || 0,
          previewUri: mime.startsWith('image/') ? a.uri : undefined,
        });
      }
    } catch (e: any) {
      AppAlert.alert('File Selection Failed', e?.message || 'Unable to select PDF document');
    }
  };

  const sizeKb = value ? `${Math.max(1, Math.round(value.sizeBytes / 1024))} KB` : '';

  return (
    <View style={styles.box}>
      <Text style={styles.label}>{label}</Text>
      {value ? (
        <View style={styles.previewCard}>
          {value.previewUri ? (
            <Image source={{ uri: value.previewUri }} style={styles.thumb} />
          ) : (
            <View style={styles.pdfBadge}>
              <Text style={styles.pdfText}>PDF</Text>
            </View>
          )}
          <View style={{ flex: 1 }}>
            <Text style={styles.fileName} numberOfLines={1}>{value.fileName}</Text>
            <Text style={styles.fileMeta}>{value.mimeType} • {sizeKb}</Text>
          </View>
          <TouchableOpacity onPress={() => onChange(null)} style={styles.removeBtn}>
            <Text style={styles.removeText}>Remove</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <View style={styles.btnRow}>
        <TouchableOpacity style={styles.pickBtn} onPress={handleCamera}>
          <Text style={styles.pickText}>📷 Camera</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.pickBtn} onPress={handleGallery}>
          <Text style={styles.pickText}>🖼️ Gallery</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.pickBtn} onPress={handlePdfPick}>
          <Text style={styles.pickText}>📄 PDF / File</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  box: { marginVertical: 8 },
  label: { fontSize: 13, fontWeight: '700', color: '#112620', marginBottom: 6 },
  btnRow: { flexDirection: 'row', gap: 6 },
  pickBtn: {
    flex: 1,
    backgroundColor: '#EFE6D2',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  pickText: { fontSize: 12, fontWeight: '700', color: '#112620' },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F9F4E8',
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#EADDC2',
    marginBottom: 8,
  },
  thumb: { width: 44, height: 44, borderRadius: 6 },
  pdfBadge: {
    width: 44,
    height: 44,
    borderRadius: 6,
    backgroundColor: '#B3261E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pdfText: { color: '#FFF', fontWeight: '800', fontSize: 12 },
  fileName: { fontSize: 12, fontWeight: '700', color: '#112620' },
  fileMeta: { fontSize: 11, color: '#5F6F68' },
  removeBtn: { paddingHorizontal: 8, paddingVertical: 4, backgroundColor: '#FDECEA', borderRadius: 6 },
  removeText: { color: '#B3261E', fontSize: 11, fontWeight: '700' },
});
