import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { supabase } from '../lib/supabase';

const KEYS = {
  completedSets: 'hsk4_completed_sets_v1',
  completedSentenceSets: 'hsk4_completed_sentence_sets_v1',
  completedStories: 'hsk4_completed_stories_v1',
  completedWords: 'hsk4_completed_words_v1',
  completedSpokenWords: 'hsk4_completed_spoken_words_v1',
  completedOralQuestions: 'hsk4_completed_oral_v1',
  completedDrawnWords: 'hsk4_completed_drawn_words_v1',
  completedWriting: 'hsk4_completed_writing_v1',
  completedWordSentences: 'hsk4_completed_word_sentences_v1',
  theme: 'hsk4_theme_v1',
  session: 'hsk4_session_v1',
  wordReps: 'hsk4_word_reps_v1',
  setWordIndex: 'hsk4_set_word_index_v1',
} as const;

interface ProgressData {
  completedSets: number[];
  completedSentenceSets: number[];
  completedStories: number[];
  completedWords: number[];
  completedSpokenWords?: number[];
  completedOralQuestions?: number[];
  completedDrawnWords?: number[];
  completedWriting: number[];
  completedWordSentences?: Record<string, string[]>;
  theme: string;
  session: unknown;
  wordReps: Record<string, number>;
  setWordIndex: Record<string, number>;
}

interface ProgressContextValue {
  ready: boolean;
  saveNow: () => Promise<void>;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

function readNumbers(key: string): number[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((n) => typeof n === 'number') : [];
  } catch {
    return [];
  }
}

function readObject<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function readLocalProgress(): ProgressData {
  let theme = 'light';
  let session: unknown = null;
  try {
    theme = localStorage.getItem(KEYS.theme) ?? 'light';
    session = JSON.parse(localStorage.getItem(KEYS.session) ?? 'null');
  } catch {
    // ignore malformed local values
  }
  return {
    completedSets: readNumbers(KEYS.completedSets),
    completedSentenceSets: readNumbers(KEYS.completedSentenceSets),
    completedStories: readNumbers(KEYS.completedStories),
    completedWords: readNumbers(KEYS.completedWords),
    completedSpokenWords: readNumbers(KEYS.completedSpokenWords),
    completedOralQuestions: readNumbers(KEYS.completedOralQuestions),
    completedDrawnWords: readNumbers(KEYS.completedDrawnWords),
    completedWriting: readNumbers(KEYS.completedWriting),
    completedWordSentences: readObject<Record<string, string[]>>(KEYS.completedWordSentences, {}),
    theme,
    session,
    wordReps: readObject<Record<string, number>>(KEYS.wordReps, {}),
    setWordIndex: readObject<Record<string, number>>(KEYS.setWordIndex, {}),
  };
}

function writeLocalProgress(data: ProgressData): void {
  try {
    localStorage.setItem(KEYS.completedSets, JSON.stringify(data.completedSets ?? []));
    localStorage.setItem(
      KEYS.completedSentenceSets,
      JSON.stringify(data.completedSentenceSets ?? [])
    );
    localStorage.setItem(KEYS.completedStories, JSON.stringify(data.completedStories ?? []));
    localStorage.setItem(KEYS.completedWords, JSON.stringify(data.completedWords ?? []));
    localStorage.setItem(
      KEYS.completedSpokenWords,
      JSON.stringify(data.completedSpokenWords ?? [])
    );
    localStorage.setItem(
      KEYS.completedOralQuestions,
      JSON.stringify(data.completedOralQuestions ?? [])
    );
    localStorage.setItem(
      KEYS.completedDrawnWords,
      JSON.stringify(data.completedDrawnWords ?? [])
    );
    localStorage.setItem(KEYS.completedWriting, JSON.stringify(data.completedWriting ?? []));
    localStorage.setItem(
      KEYS.completedWordSentences,
      JSON.stringify(data.completedWordSentences ?? {})
    );
    localStorage.setItem(KEYS.theme, data.theme ?? 'light');
    localStorage.setItem(KEYS.session, JSON.stringify(data.session ?? null));
    localStorage.setItem(KEYS.wordReps, JSON.stringify(data.wordReps ?? {}));
    localStorage.setItem(KEYS.setWordIndex, JSON.stringify(data.setWordIndex ?? {}));
  } catch {
    // ignore storage errors
  }
}

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [ready, setReady] = useState(!user);

  const saveNow = useCallback(async () => {
    if (!user || !supabase) return;
    const snapshot = readLocalProgress();
    await supabase.from('user_progress').upsert({
      user_id: user.id,
      data: snapshot,
      updated_at: new Date().toISOString(),
    });
  }, [user]);

  useEffect(() => {
    let cancelled = false;
    if (!user || !supabase) {
      setReady(true);
      return;
    }

    setReady(false);
    supabase
      .from('user_progress')
      .select('data')
      .eq('user_id', user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return;
        if (!error && data?.data) {
          writeLocalProgress(data.data as ProgressData);
        } else if (!error) {
          void saveNow();
        }
        setReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, [user?.id, saveNow]);

  useEffect(() => {
    if (!user || !supabase || !ready) return;
    let previous = JSON.stringify(readLocalProgress());
    const timer = window.setInterval(() => {
      const next = JSON.stringify(readLocalProgress());
      if (next === previous) return;
      previous = next;
      void saveNow();
    }, 1000);
    return () => window.clearInterval(timer);
  }, [user?.id, ready, saveNow]);

  return (
    <ProgressContext.Provider value={{ ready, saveNow }}>{children}</ProgressContext.Provider>
  );
};

export function useProgress(): ProgressContextValue {
  const context = useContext(ProgressContext);
  if (!context) throw new Error('useProgress must be used inside ProgressProvider');
  return context;
}
