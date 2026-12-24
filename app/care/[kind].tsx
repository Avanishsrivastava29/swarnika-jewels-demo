import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { FieldLabel, TextField } from '@/components/Inputs';
import { Note } from '@/components/Misc';
import { KeyValue } from '@/components/Rows';
import { Screen } from '@/components/Screen';
import { colors, space } from '@/config/theme';
import type { Feedback, FeedbackKind } from '@/lib/types';
import { getFeedbackTopics } from '@/services/content';
import { FeedbackError, submitFeedback } from '@/services/feedback';

/** Suggestion or issue form from Customer care */
export default function FeedbackForm() {
  const params = useLocalSearchParams<{ kind: string }>();
  const kind: FeedbackKind = params.kind === 'issue' ? 'issue' : 'suggestion';
  const topics = getFeedbackTopics(kind);
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<Feedback | null>(null);
  const title = kind === 'issue' ? 'Issues/Assistance' : 'Suggestions';

  if (sent) {
    return (
      <Screen
        title={kind === 'issue' ? 'Request received' : 'Thank you'}
        footer={<Button title="Done" onPress={() => router.back()} />}
      >
        <View style={styles.done}>
          <View style={styles.tick}>
            <Ionicons name="checkmark" size={38} color={colors.textOnPrimary} />
          </View>
          <AppText variant="body" align="center">
            {kind === 'issue'
              ? 'Our care team will call you within one working day.'
              : 'Your suggestion has reached our team. We read every one.'}
          </AppText>
        </View>
        <Card>
          <KeyValue label="Reference" value={sent.reference} emphasis />
          <KeyValue label="Topic" value={sent.topic} />
        </Card>
        <View style={styles.gapTop}>
          <Note icon="flask-outline">Demo: nothing is sent. In the real app this creates a ticket for the care team.</Note>
        </View>
      </Screen>
    );
  }

  const send = async () => {
    setError(null);
    setSending(true);
    try {
      setSent(await submitFeedback({ kind, topic, message }));
    } catch (e) {
      setError(e instanceof FeedbackError ? e.message : 'Could not send. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <Screen
      title={title}
      footer={<Button title="Submit" onPress={send} loading={sending} disabled={!topic || !message.trim()} />}
    >
      <AppText variant="body" color={colors.textMuted} style={styles.intro}>
        {kind === 'issue' ? 'Tell us what went wrong and we will help.' : 'How can we make the app or our showrooms better?'}
      </AppText>
      <FieldLabel label="Topic" required />
      <View style={styles.chips}>
        {topics.map((t) => (
          <Chip key={t} label={t} selected={topic === t} onPress={() => setTopic(t)} />
        ))}
      </View>
      <TextField
        label={kind === 'issue' ? 'Describe the issue' : 'Your suggestion'}
        required
        value={message}
        onChangeText={(t) => {
          setError(null);
          setMessage(t.slice(0, 500));
        }}
        multiline
        placeholder={kind === 'issue' ? 'For example: my payment shows pending' : 'For example: show silver rates on Home'}
        error={error}
        hint={`${message.length}/500`}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { marginBottom: space.lg },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.sm, marginBottom: space.xl },
  done: { alignItems: 'center', gap: space.lg, paddingVertical: space.xl },
  tick: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gapTop: { marginTop: space.lg },
});
