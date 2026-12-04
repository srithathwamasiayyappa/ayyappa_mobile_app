import React, { useEffect, useState } from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export interface AppAlertAction {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
}

export interface NativeLikeAlertButton {
  text?: string;
  onPress?: () => void;
  style?: 'default' | 'cancel' | 'destructive';
}

export type AppAlertType = 'error' | 'success' | 'info' | 'warning';

interface AppAlertModalProps {
  visible: boolean;
  title: string;
  message: string;
  type?: AppAlertType;
  actions?: AppAlertAction[];
  onClose: () => void;
}

const TYPE_META = {
  error: { icon: '!', bg: '#FDECEC', border: '#F5C2C2', text: '#B91C1C' },
  warning: { icon: '!', bg: '#FFF5DE', border: '#EBD399', text: '#9A5B00' },
  success: { icon: '✓', bg: '#EAF4EF', border: '#B7DFC9', text: '#114A35' },
  info: { icon: 'i', bg: '#EAF4EF', border: '#C5DFD2', text: '#112620' },
};

export const AppAlertModal: React.FC<AppAlertModalProps> = ({
  visible,
  title,
  message,
  type = 'info',
  actions,
  onClose,
}) => {
  const meta = TYPE_META[type] || TYPE_META.info;
  const buttonList: AppAlertAction[] =
    actions && actions.length > 0 ? actions : [{ label: 'OK', variant: 'primary', onPress: onClose }];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.topAccentBar} />
          <View style={styles.cardBody}>
            <View style={[styles.iconCircle, { backgroundColor: meta.bg, borderColor: meta.border }]}>
              <Text style={[styles.iconText, { color: meta.text }]}>{meta.icon}</Text>
            </View>

            <Text style={styles.title}>{title}</Text>
            <Text style={styles.message}>{message}</Text>

            <View style={styles.actionsRow}>
              {buttonList.map((btn, idx) => {
                const isSecondary = btn.variant === 'secondary';
                const isDanger = btn.variant === 'danger';
                return (
                  <TouchableOpacity
                    key={`${btn.label}-${idx}`}
                    activeOpacity={0.85}
                    onPress={() => {
                      onClose();
                      btn.onPress?.();
                    }}
                    style={[
                      styles.actionBtn,
                      isSecondary && styles.actionBtnSecondary,
                      isDanger && styles.actionBtnDanger,
                    ]}
                  >
                    <Text
                      style={[
                        styles.actionText,
                        isSecondary && styles.actionTextSecondary,
                        isDanger && styles.actionTextDanger,
                      ]}
                    >
                      {btn.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

interface GlobalAlertPayload {
  visible: boolean;
  title: string;
  message: string;
  type: AppAlertType;
  actions: AppAlertAction[];
}

const DEFAULT_GLOBAL_ALERT: GlobalAlertPayload = {
  visible: false,
  title: '',
  message: '',
  type: 'info',
  actions: [],
};

let alertListener: ((payload: GlobalAlertPayload) => void) | null = null;

function inferAlertType(title: string, message?: string): AppAlertType {
  const combined = `${title} ${message || ''}`;
  if (/\b(error|failed|failure|invalid|denied|expired|blocked|could not|unable to)\b/i.test(title) ||
      /\b(error|failed|submission error|network error)\b/i.test(combined)) {
    return 'error';
  }
  if (/\b(required|warning|confirm|delete|remove|permission|missing|attention|discard)\b/i.test(title)) {
    return 'warning';
  }
  if (/\b(success|successfully|submitted|updated|saved|verified|completed|approved|confirmed|created|added)\b/i.test(combined)) {
    return 'success';
  }
  return 'info';
}

export const AppAlert = {
  alert(
    title: string,
    message?: string,
    buttons?: NativeLikeAlertButton[],
    options?: { type?: AppAlertType }
  ) {
    const resolvedType = options?.type ?? inferAlertType(title, message);
    const mappedActions: AppAlertAction[] =
      buttons && buttons.length > 0
        ? buttons.map((btn) => ({
            label: btn.text || 'OK',
            onPress: btn.onPress,
            variant:
              btn.style === 'destructive'
                ? 'danger'
                : btn.style === 'cancel'
                  ? 'secondary'
                  : 'primary',
          }))
        : [{ label: 'OK', variant: 'primary' }];

    const payload: GlobalAlertPayload = {
      visible: true,
      title,
      message: message || '',
      type: resolvedType,
      actions: mappedActions,
    };

    if (alertListener) {
      alertListener(payload);
    }
  },
};

export const GlobalAppAlertHost: React.FC = () => {
  const [state, setState] = useState<GlobalAlertPayload>(DEFAULT_GLOBAL_ALERT);

  useEffect(() => {
    alertListener = (payload) => setState(payload);
    return () => {
      alertListener = null;
    };
  }, []);

  return (
    <AppAlertModal
      visible={state.visible}
      title={state.title}
      message={state.message}
      type={state.type}
      actions={state.actions}
      onClose={() => setState((prev) => ({ ...prev, visible: false }))}
    />
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(11, 28, 22, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 26,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFDF8',
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EADDC2',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 18,
    elevation: 16,
  },
  topAccentBar: {
    width: '100%',
    height: 4,
    backgroundColor: '#C8902B',
  },
  cardBody: {
    width: '100%',
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 18,
    alignItems: 'center',
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  iconText: {
    fontSize: 21,
    fontWeight: '800',
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: '#112620',
    textAlign: 'center',
    marginBottom: 6,
  },
  message: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#4B5B54',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 18,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  actionBtn: {
    flex: 1,
    backgroundColor: '#112620',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnSecondary: {
    backgroundColor: '#F4EFE4',
    borderWidth: 1,
    borderColor: '#DFD2B5',
  },
  actionBtnDanger: {
    backgroundColor: '#B91C1C',
  },
  actionText: {
    color: '#F5E4B8',
    fontSize: 13.5,
    fontWeight: '800',
  },
  actionTextSecondary: {
    color: '#112620',
  },
  actionTextDanger: {
    color: '#FFFFFF',
  },
});
