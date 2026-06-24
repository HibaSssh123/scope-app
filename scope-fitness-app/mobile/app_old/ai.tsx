import { useState } from 'react';
import { Alert, TextInput, StyleSheet } from 'react-native';
import { api } from '../src/api/client';
import { Screen, Card } from '../src/components/Screen';
import { AppText } from '../src/components/AppText';
import { Button } from '../src/components/Button';
import { colors } from '../src/theme';

export default function AiChat() {
  const [message, setMessage] = useState('Give me a simple workout plan for this week');
  const [answer, setAnswer] = useState('');
  async function ask() {
    try { const { data } = await api.post('/ai/chat', { message }); setAnswer(data.answer); } catch (e) { Alert.alert('AI error', 'Check backend and AI service.'); }
  }
  return <Screen>
    <Card><AppText variant="title">AI Coach</AppText><AppText variant="muted">Ask fitness, workout or nutrition questions.</AppText></Card>
    <TextInput style={styles.input} value={message} onChangeText={setMessage} multiline placeholder="Ask Scope AI..." placeholderTextColor={colors.muted} />
    <Button title="Ask AI" onPress={ask} />
    <Card><AppText>{answer || 'AI answer will appear here.'}</AppText></Card>
  </Screen>;
}
const styles = StyleSheet.create({ input: { minHeight: 120, color: colors.text, backgroundColor: colors.card, padding: 14, borderRadius: 12, borderColor: colors.border, borderWidth: 1 } });
