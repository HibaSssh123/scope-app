import { Text, TextProps, StyleSheet } from 'react-native';
import { colors } from '../theme';

type Variant = 'title' | 'h2' | 'h3' | 'body' | 'muted' | 'tiny' | 'label';

export function AppText(props: TextProps & { variant?: Variant }) {
  const { variant = 'body', style, ...rest } = props;
  return <Text {...rest} style={[styles[variant], style]} />;
}

const styles = StyleSheet.create({
  title: { color: colors.textStrong, fontSize: 28, fontWeight: '800' },
  h2: { color: colors.textStrong, fontSize: 20, fontWeight: '800' },
  h3: { color: colors.text, fontSize: 16, fontWeight: '700' },
  body: { color: colors.text, fontSize: 15 },
  muted: { color: colors.muted, fontSize: 13 },
  tiny: { color: colors.muted, fontSize: 11, fontWeight: '600' },
  label: { color: colors.muted, fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.6 },
});
