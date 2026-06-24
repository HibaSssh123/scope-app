import { ActivityIndicator, Pressable, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme';

type Variant = 'primary' | 'blue' | 'secondary' | 'ghost' | 'danger';

type Props = {
  title: string;
  onPress: () => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: StyleProp<ViewStyle>;
  fullWidth?: boolean;
};

export function Button({ title, onPress, variant = 'primary', loading, disabled, icon, style, fullWidth = true }: Props) {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        variantStyles[variant],
        fullWidth && { alignSelf: 'stretch' },
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor[variant]} />
      ) : (
        <>
          {icon && <Ionicons name={icon} size={18} color={textColor[variant]} style={{ marginRight: 8 }} />}
          <Text style={[styles.text, { color: textColor[variant] }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

const textColor: Record<Variant, string> = {
  primary: colors.onPrimary,
  blue: colors.white,
  secondary: colors.text,
  ghost: colors.primary,
  danger: colors.white,
};

const variantStyles: Record<Variant, ViewStyle> = StyleSheet.create({
  primary: { backgroundColor: colors.primary },
  blue: { backgroundColor: colors.blue },
  secondary: { backgroundColor: colors.cardAlt, borderWidth: 1, borderColor: colors.borderLight },
  ghost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.primary },
  danger: { backgroundColor: colors.danger },
});

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    paddingVertical: 15,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { fontWeight: '800', fontSize: 15 },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.85 },
});
