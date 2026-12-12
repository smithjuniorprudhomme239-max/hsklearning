import React from 'react';
import { Volume2, Square } from 'lucide-react';

interface SpeakerButtonProps {
  isSpeaking: boolean;
  onClick: () => void;
  size?: 'md' | 'lg';
  title?: string;
}

export const SpeakerButton: React.FC<SpeakerButtonProps> = ({
  isSpeaking,
  onClick,
  size = 'lg',
  title = 'Listen in normal tone (Alt + S)',
}) => {
  const dim = size === 'lg' ? 48 : 34;

  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={isSpeaking ? 'Stop audio' : 'Play Chinese audio'}
      style={{
        width: dim,
        height: dim,
        borderRadius: '14px',
        border: isSpeaking ? '1.5px solid var(--accent)' : '1.5px solid var(--border-strong)',
        background: isSpeaking ? 'var(--accent-soft)' : 'var(--surface)',
        color: isSpeaking ? 'var(--accent)' : 'var(--text)',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        flexShrink: 0,
        transition: 'all 0.16s ease',
        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
      }}
    >
      {isSpeaking ? (
        <Square size={size === 'lg' ? 18 : 14} fill="currentColor" className="speaker-wave" />
      ) : (
        <Volume2 size={size === 'lg' ? 22 : 17} strokeWidth={2} />
      )}
    </button>
  );
};
