import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { Button, Card, HelperText, Text, TextInput, Chip, useTheme } from 'react-native-paper';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { useDiary } from '../contexts/DiaryContext';
import { analyzeText } from '../services/aiClient';
import { SentimentLabel } from '../storage/diaryStorage';

type Props = NativeStackScreenProps<RootStackParamList, 'DailyEntry'>;

const sentimentMeta: Record<SentimentLabel, { color: string; label: string }> = {
  positive: { color: '#FDE68A', label: 'Pozitif' },
  neutral: { color: '#E5E7EB', label: 'Nötr' }, // neutral grey
  negative: { color: '#FEE2E2', label: 'Negatif' }, // negative red
};

const DailyEntryScreen: React.FC<Props> = ({ navigation }) => {
  const { addEntry } = useDiary();
  const theme = useTheme();
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSentiment, setLastSentiment] = useState<SentimentLabel | undefined>();
  const [lastSummary, setLastSummary] = useState('');
  const [lastAdvice, setLastAdvice] = useState('');

  const handleAnalyze = async () => {
    if (!text.trim()) {
      setError('Lütfen önce günlüğüne bir cümle yaz.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const result = await analyzeText(text.trim());
      const id = `${Date.now()}`;
      const dateISO = new Date().toISOString();

      await addEntry({
        id,
        dateISO,
        ...result,
      });

      setLastSentiment(result.sentiment);
      setLastSummary(result.summary);
      setLastAdvice(result.advice);
      setText('');
    } catch {
      setError('Bir hata oluştu, lütfen tekrar dene.');
    } finally {
      setLoading(false);
    }
  };

  const sentimentColor = lastSentiment ? sentimentMeta[lastSentiment].color : theme.colors.background;

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: sentimentColor }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.content}>
        <Text variant="titleMedium" style={styles.header}>Bugün nasılsın? Kısa bir cümle yaz.</Text>

        <TextInput
          mode="outlined"
          placeholder="Bugün motive hissediyorum ama biraz yorgunum..."
          value={text}
          onChangeText={setText}
          multiline
          numberOfLines={4}
          style={styles.input}
        />
        <HelperText type="error" visible={!!error}>
          {error ?? ''}
        </HelperText>

        <View style={styles.actions}>
          <Button mode="contained" onPress={handleAnalyze} loading={loading} disabled={loading}>
            Analiz Et
          </Button>
          <Button mode="text" onPress={() => navigation.navigate('History')}>Geçmiş</Button>
        </View>

        {!loading && lastSentiment && (
          <Card style={styles.card}>
            <Card.Title
              title="Günün Özeti"
              right={() => (
                <Chip style={{ backgroundColor: sentimentMeta[lastSentiment].color }}>
                  {sentimentMeta[lastSentiment].label}
                </Chip>
              )}
            />
            <Card.Content>
              <Text style={styles.sectionTitle}>Özet</Text>
              <Text>{lastSummary}</Text>
              <View style={{ height: 12 }} />
              <Text style={styles.sectionTitle}>Öneri</Text>
              <Text>{lastAdvice}</Text>
            </Card.Content>
          </Card>
        )}
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  header: { marginBottom: 8 },
  input: {
    minHeight: 120,
  },
  actions: {
    marginTop: 12,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  card: { marginTop: 16 },
  sectionTitle: { fontWeight: '600', marginBottom: 4 },
});

export default DailyEntryScreen;

