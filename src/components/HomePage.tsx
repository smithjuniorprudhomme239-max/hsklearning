import React from 'react';
import {
  BookOpen,
  Brush,
  ChevronRight,
  FilePenLine,
  GraduationCap,
  Library,
  MessageCircleQuestion,
  MessageSquareText,
  Mic,
  Music2,
  PenLine,
} from 'lucide-react';
import { Hsk4Mode } from '../types/hsk';

interface HomePageProps {
  onOpen: (mode: Hsk4Mode) => void;
  counts: {
    sentenceSets: number;
    completedSentenceSets: number;
    phraseSets: number;
    completedPhraseSets: number;
    vocabSets: number;
    completedVocabSets: number;
    stories: number;
    completedStories: number;
    writingPrompts: number;
    completedWritingPrompts: number;
    oralQuestions: number;
    completedOralQuestions: number;
    vocabWords: number;
    completedVocabWords: number;
    completedSpokenWords: number;
    completedDrawnWords: number;
  };
}

interface RowItem {
  mode: Hsk4Mode;
  title: string;
  description: string;
  icon: React.ReactNode;
  done?: number;
  total?: number;
}

interface Section {
  title: string;
  items: RowItem[];
}

export const HomePage: React.FC<HomePageProps> = ({ onOpen, counts }) => {
  const totalTasks =
    counts.sentenceSets +
    counts.phraseSets +
    counts.vocabSets +
    counts.stories +
    counts.writingPrompts +
    counts.oralQuestions;
  const doneTasks =
    counts.completedSentenceSets +
    counts.completedPhraseSets +
    counts.completedVocabSets +
    counts.completedStories +
    counts.completedWritingPrompts +
    counts.completedOralQuestions;
  const pct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  const sections: Section[] = [
    {
      title: 'Core Study',
      items: [
        {
          mode: 'sentences',
          title: 'Sentence Sets',
          description: 'Listen and type full HSK 4 sentences with pinyin hints.',
          icon: <BookOpen size={18} />,
          done: counts.completedSentenceSets,
          total: counts.sentenceSets,
        },
        {
          mode: 'phrases',
          title: 'Everyday Phrases',
          description: 'Browse and type common daily HSK 4 phrases in sets of 20.',
          icon: <MessageSquareText size={18} />,
          done: counts.completedPhraseSets,
          total: counts.phraseSets,
        },
        {
          mode: 'vocab-sets',
          title: 'Vocabulary Sets',
          description: 'Practice 20-word sets with 5-repetition typing drills.',
          icon: <Library size={18} />,
          done: counts.completedVocabSets,
          total: counts.vocabSets,
        },
        {
          mode: 'stories',
          title: 'Stories',
          description: 'Read and type short HSK 4 passages sentence by sentence.',
          icon: <GraduationCap size={18} />,
          done: counts.completedStories,
          total: counts.stories,
        },
      ],
    },
    {
      title: 'Speaking & Listening',
      items: [
        {
          mode: 'tones',
          title: 'Tones & Pronunciation',
          description: 'Review tones, sandhi rules, sounds, and take a quiz.',
          icon: <Music2 size={18} />,
        },
        {
          mode: 'speaking',
          title: 'Speak Pronunciation',
          description: 'Say words aloud and compare your pronunciation.',
          icon: <Mic size={18} />,
          done: counts.completedSpokenWords,
          total: counts.vocabWords,
        },
        {
          mode: 'oral-qa',
          title: 'Oral Q&A',
          description: 'Answer spoken questions in Chinese or English.',
          icon: <MessageCircleQuestion size={18} />,
          done: counts.completedOralQuestions,
          total: counts.oralQuestions,
        },
      ],
    },
    {
      title: 'Writing & Characters',
      items: [
        {
          mode: 'writing',
          title: 'Writing',
          description: 'Write guided responses to HSK 4 prompts.',
          icon: <PenLine size={18} />,
          done: counts.completedWritingPrompts,
          total: counts.writingPrompts,
        },
        {
          mode: 'char-pad',
          title: 'Hanzi Pad',
          description: 'Practice drawing Chinese characters by hand.',
          icon: <Brush size={18} />,
          done: counts.completedDrawnWords,
          total: counts.vocabWords,
        },
        {
          mode: 'test-writing',
          title: 'Test Writing',
          description: 'Recall and write characters from memory.',
          icon: <FilePenLine size={18} />,
          done: counts.completedDrawnWords,
          total: counts.vocabWords,
        },
      ],
    },
  ];

  return (
    <main className="home-page">
      <div className="home-hero">
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h1>New HSK 4</h1>
            <p style={{ marginTop: '4px' }}>
              Pick any practice section below or jump straight from the sidebar.
            </p>
          </div>
          <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-muted)' }}>
            <strong style={{ color: 'var(--accent)' }}>{pct}%</strong> complete ({doneTasks}/{totalTasks})
          </span>
        </div>
        <div className="progress-track" aria-label={`Overall progress ${pct}%`}>
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {sections.map((section) => (
        <section key={section.title} className="home-section">
          <h2 className="home-section-title">{section.title}</h2>
          <div className="home-list">
            {section.items.map((item) => (
              <button
                key={item.mode}
                type="button"
                className="home-row"
                onClick={() => onOpen(item.mode)}
              >
                <span className="home-row-icon">{item.icon}</span>
                <span className="home-row-body">
                  <span className="home-row-title">{item.title}</span>
                  <span className="home-row-desc">{item.description}</span>
                </span>
                <span className="home-row-meta">
                  {item.total !== undefined && (
                    <span>
                      {item.done ?? 0}/{item.total}
                    </span>
                  )}
                  <ChevronRight size={16} />
                </span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
};
