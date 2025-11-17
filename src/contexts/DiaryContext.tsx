import React, { createContext, useContext, useEffect, useState } from 'react';
import { DiaryEntry, loadDiaryEntries, saveDiaryEntries } from '../storage/diaryStorage';

type DiaryContextValue = {
  entries: DiaryEntry[];
  addEntry: (entry: DiaryEntry) => Promise<void>;
  deleteEntry: (id: string) => Promise<void>;
  loading: boolean;
};

const DiaryContext = createContext<DiaryContextValue | undefined>(undefined);

export const DiaryProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      try {
        const stored = await loadDiaryEntries();
        setEntries(stored);
      } finally {
        setLoading(false);
      }
    };

    void init();
  }, []);

  const addEntry = async (entry: DiaryEntry) => {
    const updated = [entry, ...entries];
    setEntries(updated);
    await saveDiaryEntries(updated);
  };

  const deleteEntry = async (id: string) => {
    const updated = entries.filter(e => e.id !== id);
    setEntries(updated);
    await saveDiaryEntries(updated);
  };

  return (
    <DiaryContext.Provider value={{ entries, addEntry, deleteEntry, loading }}>
      {children}
    </DiaryContext.Provider>
  );
};

export const useDiary = (): DiaryContextValue => {
  const ctx = useContext(DiaryContext);
  if (!ctx) {
    throw new Error('useDiary must be used within a DiaryProvider');
  }
  return ctx;
};

