import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { colors, spacing, typography, radius } from '../src/theme/tokens';
import { extractReceiptMock } from '../src/services/insights';

export default function ScanScreen() {
  const router = useRouter();
  const [image, setImage] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  const pick = async (useCamera: boolean) => {
    try {
      if (useCamera) {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) { Alert.alert('Permission needed', 'Camera permission is required to scan receipts.'); return; }
      } else {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) { Alert.alert('Permission needed', 'Photo library permission is required.'); return; }
      }
      const result = useCamera
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8 })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
      if (!result.canceled && result.assets?.[0]?.uri) {
        setImage(result.assets[0].uri);
      }
    } catch (e: any) {
      Alert.alert('Could not open picker', e?.message || 'Please try again.');
    }
  };

  const process = async () => {
    if (!image) { Alert.alert('No image', 'Please capture or select a receipt image first.'); return; }
    setProcessing(true);
    try {
      const extracted = await extractReceiptMock(image);
      router.push({ pathname: '/receipt-review', params: { imageUri: image, data: JSON.stringify(extracted) } });
    } catch (e) {
      Alert.alert('Processing failed', 'Could not extract receipt data. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}><MaterialIcons name="arrow-back" size={22} color={colors.dark.onSurface} /></TouchableOpacity>
        <Text style={styles.headerTitle}>Scan Receipt</Text>
        <View style={styles.iconBtn}><MaterialIcons name="flash-on" size={22} color={colors.dark.onSurface} /></View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.frame}>
          {image ? (
            <Image source={{ uri: image }} style={styles.preview} resizeMode="cover" />
          ) : (
            <View style={styles.placeholder}>
              <MaterialIcons name="receipt-long" size={64} color={colors.dark.onSurfaceVariant} />
              <Text style={styles.placeholderText}>Position receipt within frame</Text>
              <Text style={styles.placeholderSub}>Capture a clear photo or choose from gallery</Text>
            </View>
          )}
          <View style={styles.cornerTL} />
          <View style={styles.cornerTR} />
          <View style={styles.cornerBL} />
          <View style={styles.cornerBR} />
          {processing && (
            <View style={styles.processingOverlay}>
              <ActivityIndicator size="large" color={colors.dark.primary} />
              <Text style={styles.processingText}>Extracting receipt data...</Text>
              <Text style={styles.processingSub}>Running OCR (demo)</Text>
            </View>
          )}
        </View>

        <View style={styles.hintPill}>
          <MaterialIcons name="center-focus-strong" size={18} color={colors.dark.primary} />
          <Text style={styles.hintText}>{image ? 'Receipt ready. Review or retake before processing.' : 'Align receipt within frame'}</Text>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => pick(false)} disabled={processing}>
            <View style={styles.actionIcon}><MaterialIcons name="photo-library" size={22} color={colors.dark.onSurface} /></View>
            <Text style={styles.actionLabel}>Gallery</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.captureBtn} onPress={() => (image ? process() : pick(true))} disabled={processing}>
            <MaterialIcons name={image ? 'auto-awesome' : 'photo-camera'} size={30} color={colors.dark.onPrimary} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionBtn} onPress={() => { setImage(null); }} disabled={processing || !image}>
            <View style={[styles.actionIcon, !image && { opacity: 0.4 }]}><MaterialIcons name="refresh" size={22} color={colors.dark.onSurface} /></View>
            <Text style={[styles.actionLabel, !image && { opacity: 0.4 }]}>Retake</Text>
          </TouchableOpacity>
        </View>

        {image ? (
          <TouchableOpacity style={styles.processBtn} onPress={process} disabled={processing}>
            <Text style={styles.processBtnText}>{processing ? 'Processing...' : 'Extract receipt details'}</Text>
          </TouchableOpacity>
        ) : (
          <Text style={styles.footerNote}>Tip: You can also pick an existing photo from your gallery.</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.dark.surface },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.page, paddingVertical: spacing.md },
  iconBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.dark.surfaceContainerHigh, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { ...typography.titleLg, color: colors.dark.onSurface },
  content: { padding: spacing.xl, paddingBottom: 40, alignItems: 'center' },
  frame: { width: '100%', aspectRatio: 3/4, borderRadius: radius.xl, overflow: 'hidden', borderWidth: 2, borderColor: 'rgba(139,213,182,0.6)', backgroundColor: colors.dark.surfaceContainer, marginBottom: spacing.lg },
  preview: { width: '100%', height: '100%' },
  placeholder: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  placeholderText: { ...typography.titleMd, color: colors.dark.onSurface, marginTop: spacing.md, textAlign: 'center' },
  placeholderSub: { ...typography.bodyMd, color: colors.dark.onSurfaceVariant, marginTop: 6, textAlign: 'center' },
  cornerTL: { position: 'absolute', top: 16, left: 16, width: 28, height: 28, borderTopWidth: 4, borderLeftWidth: 4, borderColor: colors.dark.primary, borderTopLeftRadius: 8 },
  cornerTR: { position: 'absolute', top: 16, right: 16, width: 28, height: 28, borderTopWidth: 4, borderRightWidth: 4, borderColor: colors.dark.primary, borderTopRightRadius: 8 },
  cornerBL: { position: 'absolute', bottom: 16, left: 16, width: 28, height: 28, borderBottomWidth: 4, borderLeftWidth: 4, borderColor: colors.dark.primary, borderBottomLeftRadius: 8 },
  cornerBR: { position: 'absolute', bottom: 16, right: 16, width: 28, height: 28, borderBottomWidth: 4, borderRightWidth: 4, borderColor: colors.dark.primary, borderBottomRightRadius: 8 },
  processingOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(16,20,18,0.72)', alignItems: 'center', justifyContent: 'center' },
  processingText: { ...typography.titleMd, color: colors.dark.onSurface, marginTop: spacing.md },
  processingSub: { ...typography.labelSm, color: colors.dark.onSurfaceVariant, marginTop: 4 },
  hintPill: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.dark.surfaceContainerHigh, paddingHorizontal: spacing.lg, paddingVertical: 10, borderRadius: radius.full, borderWidth: 1, borderColor: colors.dark.outlineVariant },
  hintText: { ...typography.labelMd, color: colors.dark.onSurface, flexShrink: 1 },
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%', marginTop: spacing.xl, paddingHorizontal: spacing.lg },
  actionBtn: { alignItems: 'center', gap: 6, minWidth: 70 },
  actionIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.dark.surfaceContainerHigh, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { ...typography.labelSm, color: colors.dark.onSurfaceVariant },
  captureBtn: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.dark.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: 'rgba(139,213,182,0.3)' },
  processBtn: { marginTop: spacing.xl, backgroundColor: colors.dark.primary, paddingHorizontal: 24, paddingVertical: 14, borderRadius: radius.full, width: '100%', alignItems: 'center' },
  processBtnText: { ...typography.labelLg, color: colors.dark.onPrimary },
  footerNote: { ...typography.labelSm, color: colors.dark.onSurfaceVariant, marginTop: spacing.xl, textAlign: 'center' },
});
