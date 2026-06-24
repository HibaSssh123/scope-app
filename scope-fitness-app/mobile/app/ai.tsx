import { useCallback, useRef, useState } from 'react';
import {
  View, StyleSheet, TextInput, ScrollView, Pressable,
  KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '../src/components/AppText';
import { Header } from '../src/components/ui/Header';
import { AiApi, AiMessage } from '../src/api/client';
import { colors, radius, spacing } from '../src/theme';
import { SafeAreaView } from 'react-native-safe-area-context';

type Msg = { id: string; role: 'user' | 'assistant'; content: string };

const PILLS: { label: string; message: string; intent: string }[] = [
  { label: '🥗 Nutrition advice', message: 'Give me general nutrition advice for my goal.', intent: 'nutrition_advice' },
  { label: '💪 Suggest a chest exercise', message: 'Suggest a good chest exercise for the gym.', intent: 'workout_advice' },
  { label: '📈 Analyze my progress', message: 'Analyze my recent progress and give feedback.', intent: 'progress_analysis' },
  { label: '🍽️ Calories in greek yogurt', message: 'How many calories are in greek yogurt?', intent: 'nutrition_advice' },
];

export default function AiChat() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const scroller = useRef<ScrollView>(null);

  const loadHistory = useCallback(async () => {
    try {
      const data = await AiApi.history();
      setMessages(data.map((m: AiMessage, i: number) => ({ id: m.id || String(i), role: m.role, content: m.content })));
    } catch {
      /* ignore */
    }
  }, []);

  useFocusEffect(useCallback(() => { loadHistory(); }, [loadHistory]));

  async function send(text?: string, intent?: string) {
    const message = (text ?? input).trim();
    if (!message || sending) return;
    setInput('');
    setMessages((m) => [...m, { id: 'u' + Date.now(), role: 'user', content: message }]);
    setSending(true);
    try {
      const res = await AiApi.chat(message, intent);
      setMessages((m) => [...m, { id: 'a' + Date.now(), role: 'assistant', content: res.answer }]);
    } catch {
      setMessages((m) => [...m, { id: 'e' + Date.now(), role: 'assistant', content: 'Could not reach the AI service. Check your connection and try again.' }]);
    } finally {
      setSending(false);
    }
  }

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={{ paddingHorizontal: spacing.xl, paddingTop: spacing.lg }}>
        <Header title="AI Coach" subtitle="Grounded on your real data" back />
      </View>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
        <ScrollView
          ref={scroller}
          contentContainerStyle={styles.thread}
          onContentSizeChange={() => scroller.current?.scrollToEnd({ animated: true })}
        >
          {messages.length === 0 && (
            <View style={styles.emptyWrap}>
              <View style={styles.botIcon}><Ionicons name="sparkles" size={28} color={colors.primary} /></View>
              <AppText variant="h3" style={{ textAlign: 'center' }}>Ask your AI Coach</AppText>
              <AppText variant="muted" style={{ textAlign: 'center' }}>
                Answers are grounded in the app's 8,000-food and 420-exercise datasets.
              </AppText>
            </View>
          )}
          {messages.map((m) => (
            <View key={m.id} style={[styles.bubble, m.role === 'user' ? styles.user : styles.assistant]}>
              <AppText style={m.role === 'user' ? { color: colors.onPrimary } : { color: colors.text }}>{m.content}</AppText>
            </View>
          ))}
          {sending && (
            <View style={[styles.bubble, styles.assistant, { flexDirection: 'row', gap: 8, alignItems: 'center' }]}>
              <ActivityIndicator color={colors.primary} size="small" />
              <AppText variant="muted">Thinking…</AppText>
            </View>
          )}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pillRow} contentContainerStyle={{ gap: spacing.sm }}>
          {PILLS.map((p) => (
            <Pressable key={p.label} style={styles.pill} onPress={() => send(p.message, p.intent)}>
              <AppText style={{ color: colors.primary, fontSize: 13, fontWeight: '600' }}>{p.label}</AppText>
            </Pressable>
          ))}
        </ScrollView>

        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="Message your AI coach…"
            placeholderTextColor={colors.muted}
            multiline
          />
          <Pressable style={styles.sendBtn} onPress={() => send()} disabled={sending}>
            <Ionicons name="send" size={18} color={colors.onPrimary} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  thread: { padding: spacing.xl, gap: spacing.md, flexGrow: 1 },
  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, paddingVertical: spacing.xxxl },
  botIcon: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: colors.primaryDim,
    alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm,
  },
  bubble: { maxWidth: '85%', borderRadius: radius.lg, padding: spacing.md },
  user: { backgroundColor: colors.primary, alignSelf: 'flex-end' },
  assistant: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, alignSelf: 'flex-start' },
  pillRow: { paddingHorizontal: spacing.xl, paddingVertical: spacing.sm, flexGrow: 0 },
  pill: { borderColor: colors.primary, borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 8 },
  inputBar: {
    flexDirection: 'row', gap: spacing.sm, padding: spacing.md, alignItems: 'flex-end',
    borderTopColor: colors.border, borderTopWidth: 1,
  },
  input: {
    flex: 1, color: colors.text, backgroundColor: colors.card, borderColor: colors.border,
    borderWidth: 1, borderRadius: radius.lg, padding: spacing.md, maxHeight: 120,
  },
  sendBtn: { backgroundColor: colors.primary, borderRadius: radius.lg, width: 46, height: 46, alignItems: 'center', justifyContent: 'center' },
});
