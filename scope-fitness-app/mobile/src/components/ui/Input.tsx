import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, TextInputProps, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '../AppText';
import { colors, radius, spacing } from '../../theme';

type Props = TextInputProps & {
  label?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  unit?: string;
  isPassword?: boolean;
  error?: string;
};

export function Input({ label, icon, unit, isPassword, error, style, ...rest }: Props) {
  const [hidden, setHidden] = useState(!!isPassword);
  return (
    <View style={{ gap: 6 }}>
      {label ? <AppText variant="label">{label}</AppText> : null}
      <View style={[styles.row, error && styles.rowError]}>
        {icon && <Ionicons name={icon} size={18} color={colors.muted} style={{ marginRight: 8 }} />}
        <TextInput
          style={[styles.input, style]}
          placeholderTextColor={colors.muted}
          secureTextEntry={isPassword ? hidden : rest.secureTextEntry}
          {...rest}
        />
        {unit ? (
          <View style={styles.unitTag}>
            <AppText variant="tiny" style={{ color: colors.text }}>{unit}</AppText>
          </View>
        ) : null}
        {isPassword ? (
          <Pressable onPress={() => setHidden((h) => !h)} hitSlop={10}>
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={20} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>
      {error ? <AppText style={{ color: colors.danger, fontSize: 12 }}>{error}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
  },
  rowError: { borderColor: colors.danger },
  input: { flex: 1, color: colors.text, paddingVertical: 12, fontSize: 15 },
  unitTag: {
    borderColor: colors.borderLight,
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginLeft: 8,
  },
});
