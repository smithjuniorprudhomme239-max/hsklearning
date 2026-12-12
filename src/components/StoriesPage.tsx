import React from 'react';
import { ArrowRight, BookText, CheckCircle2, Circle } from 'lucide-react';
import { HskStory } from '../data/hsk4Stories';

interface StoriesPageProps {
  stories: HskStory[];
  completedStoryIds: Set<number>;
  onSelectStory: (storyId: number) => void;
  onToggleStoryComplete: (storyId: number) => void;
}

export const StoriesPage: React.FC<StoriesPageProps> = ({
  stories,
  completedStoryIds,
  onSelectStory,
  onToggleStoryComplete,
}) => {
  return (
    <main style={{ flex: 1, padding: '24px 0 40px' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          marginBottom: '20px',
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>
            New HSK 4 Stories
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            Read and type full HSK Level 4 passages sentence by sentence with automatic audio.
          </p>
        </div>

        <div
          style={{
            padding: '8px 14px',
            borderRadius: '10px',
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            fontSize: '0.88rem',
            fontWeight: 600,
          }}
        >
          <span style={{ color: 'var(--correct)' }}>{completedStoryIds.size}</span> /{' '}
          {stories.length} stories completed
        </div>
      </div>

      <div className="stories-grid">
        {stories.map((story) => {
          const isDone = completedStoryIds.has(story.id);
          return (
            <div
              key={story.id}
              onClick={() => onSelectStory(story.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectStory(story.id);
                }
              }}
              style={{
                background: isDone ? 'var(--correct-bg)' : 'var(--surface)',
                border: isDone ? '1.5px solid var(--correct)' : '1.5px solid var(--border)',
                borderRadius: '16px',
                padding: '20px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '14px',
                boxShadow: '0 2px 10px rgba(0, 0, 0, 0.03)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: '10px',
                }}
              >
                <div>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      color: 'var(--accent)',
                      marginBottom: '6px',
                    }}
                  >
                    <BookText size={13} />
                    Story {story.id} · {story.sentences.length} sentences
                  </div>
                  <div className="zh" style={{ fontWeight: 700, fontSize: '1.2rem', color: 'var(--text)' }}>
                    {story.titleZh}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {story.titleEn}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleStoryComplete(story.id);
                  }}
                  title={isDone ? 'Marked complete (click to unmark)' : 'Mark story as complete'}
                  aria-label={
                    isDone ? `Unmark ${story.titleEn}` : `Mark ${story.titleEn} complete`
                  }
                  style={{
                    border: 'none',
                    background: 'transparent',
                    padding: '4px',
                    cursor: 'pointer',
                    color: isDone ? 'var(--correct)' : 'var(--border-strong)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {isDone ? <CheckCircle2 size={22} /> : <Circle size={22} />}
                </button>
              </div>

              <div
                className="zh"
                style={{
                  fontSize: '0.9rem',
                  color: 'var(--text-muted)',
                  lineHeight: 1.5,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {story.sentences[0]?.zh} {story.sentences[1]?.zh}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {story.keyWords.map((kw) => (
                  <span
                    key={kw}
                    className="zh"
                    style={{
                      fontSize: '0.75rem',
                      padding: '2px 8px',
                      borderRadius: '999px',
                      background: 'var(--surface-muted)',
                      border: '1px solid var(--border)',
                      color: 'var(--text-muted)',
                    }}
                  >
                    {kw}
                  </span>
                ))}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  color: isDone ? 'var(--correct)' : 'var(--accent)',
                  paddingTop: '4px',
                }}
              >
                <span>{isDone ? 'Completed' : 'Start Story'}</span>
                <ArrowRight size={14} />
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
};
