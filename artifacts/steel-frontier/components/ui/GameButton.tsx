import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View, ViewStyle } from 'react-native';
import { Feather } from '@expo/vector-icons';

interface Props {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'gold';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  icon?: string;
  style?: ViewStyle;
  fullWidth?: boolean;
}

const VARIANTS = {
  primary: { bg: '#1E2430', border: '#C8A84B', text: '#C8A84B' },
  secondary: { bg: '#141418', border: '#333', text: '#AAA' },
  danger: { bg: '#2A1010', border: '#CC2222', text: '#CC2222' },
  ghost: { bg: 'transparent', border: 'transparent', text: '#888' },
  gold: { bg: '#C8A84B', border: '#C8A84B', text: '#0A0A0C' },
};

const SIZES = {
  sm: { paddingH: 12, paddingV: 7, fontSize: 12 },
  md: { paddingH: 18, paddingV: 11, fontSize: 14 },
  lg: { paddingH: 24, paddingV: 15, fontSize: 16 },
};

export default function GameButton({ label, onPress, variant = 'primary', size = 'md', disabled, loading, icon, style, fullWidth }: Props) {
  const v = VARIANTS[variant];
  const s = SIZES[size];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.75}
      style={[
        styles.base,
        {
          backgroundColor: v.bg,
          borderColor: v.border,
          paddingHorizontal: s.paddingH,
          paddingVertical: s.paddingV,
          opacity: disabled ? 0.45 : 1,
          width: fullWidth ? '100%' : undefined,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={v.text} />
      ) : (
        <View style={styles.inner}>
          {icon && <Feather name={icon as any} size={s.fontSize} color={v.text} style={{ marginRight: 6 }} />}
          <Text style={[styles.label, { color: v.text, fontSize: s.fontSize }]}>{label}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 1.5,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inner: { flexDirection: 'row', alignItems: 'center' },
  label: { fontWeight: '700', letterSpacing: 0.8 },
});
