import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export interface FlashUpdatePayload {
  id: number;
  title: string;
  message: string;
  category?: string;
  deepLinkScreen?: string | null;
  deepLinkTitle?: string | null;
  deepLinkUrl?: string | null;
}

interface FlashUpdateModalProps {
  visible: boolean;
  flash: FlashUpdatePayload | null;
  onDismiss: () => void;
  onAction: (flash: FlashUpdatePayload) => void;
}

export const FlashUpdateModal: React.FC<FlashUpdateModalProps> = ({
  visible,
  flash,
  onDismiss,
  onAction,
}) => {
  if (!flash) return null;

  const hasDeepLink = Boolean(flash.deepLinkScreen || flash.deepLinkUrl);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <View style={styles.backdrop}>
        <LinearGradient
          colors={['#0B2C22', '#173D32', '#0A221A']}
          style={styles.card}
        >
          <View style={styles.topRow}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>
                ✦ {(flash.category || 'LATEST UPDATE').toUpperCase()} ✦
              </Text>
            </View>
            <TouchableOpacity onPress={onDismiss} style={styles.closeBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Text style={styles.closeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.title}>{flash.title}</Text>
          <Text style={styles.message}>{flash.message}</Text>

          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={styles.dismissBtn}
              onPress={onDismiss}
              activeOpacity={0.8}
            >
              <Text style={styles.dismissBtnText}>Close</Text>
            </TouchableOpacity>

            {hasDeepLink && (
              <TouchableOpacity
                style={styles.ctaBtn}
                onPress={() => onAction(flash)}
                activeOpacity={0.85}
              >
                <Text style={styles.ctaBtnText}>
                  {flash.deepLinkTitle || 'Explore Now →'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </LinearGradient>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 18, 14, 0.72)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 20,
    borderWidth: 1.8,
    borderColor: '#DFA62E',
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  categoryBadge: {
    backgroundColor: 'rgba(223, 166, 46, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(245, 207, 120, 0.6)',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  categoryText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#F5CF78',
    letterSpacing: 0.6,
  },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    color: '#FFFDF8',
    fontSize: 13,
    fontWeight: '700',
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFDF8',
    marginBottom: 8,
  },
  message: {
    fontSize: 13.5,
    lineHeight: 21,
    color: '#D7E6DF',
    marginBottom: 18,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 10,
  },
  dismissBtn: {
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  dismissBtnText: {
    color: '#E5EFEA',
    fontSize: 13,
    fontWeight: '600',
  },
  ctaBtn: {
    backgroundColor: '#DFA62E',
    paddingVertical: 9,
    paddingHorizontal: 18,
    borderRadius: 12,
  },
  ctaBtnText: {
    color: '#0C251E',
    fontSize: 13,
    fontWeight: '800',
  },
});
