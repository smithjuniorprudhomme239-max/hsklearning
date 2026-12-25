import React from 'react';
import {
  BookOpen,
  Brush,
  FilePenLine,
  GraduationCap,
  Home,
  Library,
  LogIn,
  LogOut,
  MessageCircleQuestion,
  MessageSquareText,
  Mic,
  Moon,
  Music2,
  PenLine,
  Sun,
  X,
} from 'lucide-react';
import { Hsk4Mode, HskLevel } from '../types/hsk';

interface NavItem {
  mode: Hsk4Mode;
  label: string;
  icon: React.ReactNode;
  badge?: string;
}

interface AppSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeLevel: HskLevel;
  onSelectLevel: (level: HskLevel) => void;
  activeMode: Hsk4Mode;
  isDrillingWord: boolean;
  onOpenMode: (mode: Hsk4Mode) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  userEmail?: string;
  onSignIn: () => void;
  onSignOut: () => void;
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
  };
}

export const AppSidebar: React.FC<AppSidebarProps> = ({
  isOpen,
  onClose,
  activeLevel,
  onSelectLevel,
  activeMode,
  isDrillingWord,
  onOpenMode,
  darkMode,
  onToggleDarkMode,
  userEmail,
  onSignIn,
  onSignOut,
  counts,
}) => {
  const studyItems: NavItem[] = [
    {
      mode: 'sentences',
      label: 'Sentences',
      icon: <BookOpen size={17} />,
      badge: `${counts.completedSentenceSets}/${counts.sentenceSets}`,
    },
    {
      mode: 'phrases',
      label: 'Everyday Phrases',
      icon: <MessageSquareText size={17} />,
      badge: `${counts.completedPhraseSets}/${counts.phraseSets}`,
    },
    {
      mode: 'vocab-sets',
      label: 'Vocabulary',
      icon: <Library size={17} />,
      badge: `${counts.completedVocabSets}/${counts.vocabSets}`,
    },
    {
      mode: 'stories',
      label: 'Stories',
      icon: <GraduationCap size={17} />,
      badge: `${counts.completedStories}/${counts.stories}`,
    },
  ];

  const speakingItems: NavItem[] = [
    {
      mode: 'tones',
      label: 'Tones',
      icon: <Music2 size={17} />,
    },
    {
      mode: 'speaking',
      label: 'Speaking',
      icon: <Mic size={17} />,
    },
    {
      mode: 'oral-qa',
      label: 'Oral Q&A',
      icon: <MessageCircleQuestion size={17} />,
      badge: `${counts.completedOralQuestions}/${counts.oralQuestions}`,
    },
  ];

  const writingItems: NavItem[] = [
    {
      mode: 'writing',
      label: 'Writing',
      icon: <PenLine size={17} />,
      badge: `${counts.completedWritingPrompts}/${counts.writingPrompts}`,
    },
    {
      mode: 'char-pad',
      label: 'Hanzi Pad',
      icon: <Brush size={17} />,
    },
    {
      mode: 'test-writing',
      label: 'Test Writing',
      icon: <FilePenLine size={17} />,
    },
  ];

  const handleNav = (mode: Hsk4Mode) => {
    onSelectLevel('hsk4');
    onOpenMode(mode);
    onClose();
  };

  const isModeActive = (mode: Hsk4Mode) =>
    activeLevel === 'hsk4' && !isDrillingWord && activeMode === mode;

  return (
    <>
      <div
        className={`sidebar-backdrop${isOpen ? ' open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`app-sidebar${isOpen ? ' open' : ''}`}
        aria-label="Primary navigation"
      >
        {/* Brand */}
        <div className="sidebar-brand">
          <button
            type="button"
            className="sidebar-logo"
            onClick={() => handleNav('home')}
          >
            <span className="sidebar-logo-mark zh">汉</span>
            <span>HSK Learning</span>
          </button>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Compact Level Switcher */}
        <div className="level-segmented" role="tablist" aria-label="HSK Level">
          <button
            type="button"
            role="tab"
            aria-selected={activeLevel === 'hsk4'}
            className={`level-seg-btn${activeLevel === 'hsk4' ? ' active' : ''}`}
            onClick={() => {
              onSelectLevel('hsk4');
              onClose();
            }}
          >
            HSK 4
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeLevel === 'hsk5'}
            className={`level-seg-btn${activeLevel === 'hsk5' ? ' active' : ''}`}
            onClick={() => {
              onSelectLevel('hsk5');
              onClose();
            }}
          >
            HSK 5
            <span className="level-seg-tag">Soon</span>
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="sidebar-nav">
          <div className="sidebar-group">
            <button
              type="button"
              className={`sidebar-link${isModeActive('home') ? ' active' : ''}`}
              onClick={() => handleNav('home')}
            >
              <Home size={17} />
              <span>Home</span>
            </button>
          </div>

          <div className="sidebar-group">
            <div className="sidebar-group-label">Study</div>
            {studyItems.map((item) => (
              <button
                key={item.mode}
                type="button"
                className={`sidebar-link${isModeActive(item.mode) ? ' active' : ''}`}
                onClick={() => handleNav(item.mode)}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge && <span className="sidebar-link-badge">{item.badge}</span>}
              </button>
            ))}
          </div>

          <div className="sidebar-group">
            <div className="sidebar-group-label">Speaking &amp; Listening</div>
            {speakingItems.map((item) => (
              <button
                key={item.mode}
                type="button"
                className={`sidebar-link${isModeActive(item.mode) ? ' active' : ''}`}
                onClick={() => handleNav(item.mode)}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge && <span className="sidebar-link-badge">{item.badge}</span>}
              </button>
            ))}
          </div>

          <div className="sidebar-group">
            <div className="sidebar-group-label">Writing</div>
            {writingItems.map((item) => (
              <button
                key={item.mode}
                type="button"
                className={`sidebar-link${isModeActive(item.mode) ? ' active' : ''}`}
                onClick={() => handleNav(item.mode)}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge && <span className="sidebar-link-badge">{item.badge}</span>}
              </button>
            ))}
          </div>
        </nav>

        {/* Bottom Utility Links */}
        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-link"
            onClick={onToggleDarkMode}
          >
            {darkMode ? <Sun size={17} /> : <Moon size={17} />}
            <span>{darkMode ? 'Light mode' : 'Dark mode'}</span>
          </button>
          {userEmail ? (
            <>
              <button
                type="button"
                className="sidebar-link"
                onClick={onSignOut}
              >
                <LogOut size={17} />
                <span>Sign out</span>
              </button>
              <div className="sidebar-user" title={userEmail}>{userEmail}</div>
            </>
          ) : (
            <button
              type="button"
              className="sidebar-link"
              onClick={() => {
                onClose();
                onSignIn();
              }}
            >
              <LogIn size={17} />
              <span>Sign in</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
};
