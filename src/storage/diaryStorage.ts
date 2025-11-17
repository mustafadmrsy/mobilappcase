import AsyncStorage from '@react-native-async-storage/async-storage';

export type SentimentLabel = 'positive' | 'neutral' | 'negative';

export type DiaryEntry = {
  id: string;
  text: string;
  dateISO: string;
  sentiment: SentimentLabel;
  summary: string;
  advice: string;
};

const STORAGE_KEY = 'AI_DIARY_ENTRIES_V1';

export const loadDiaryEntries = async (): Promise<DiaryEntry[]> => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as DiaryEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const saveDiaryEntries = async (entries: DiaryEntry[]): Promise<void> => {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
};

