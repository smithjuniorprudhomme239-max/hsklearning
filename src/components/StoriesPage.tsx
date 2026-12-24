import React from 'react';
import { CheckCircle2, ChevronRight, Circle } from 'lucide-react';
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
  const pct = stories.length > 0 ? Math.round((completedStoryIds.size / stories.length) * 100) : 0;

  return (
    <main className="collection-page">
      <div className="collection-header">
        <div>
          <h1>Stories</h1>
          <p>Read and type short HSK 4 passages sentence by sentence with audio.</p>
        </div>
        <div className="collection-stat">
          <strong>{completedStoryIds.size}</strong> / {stories.length} completed
        </div>
      </div>

      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${pct}%`, background: 'var(--correct)' }} />
      </div>

      <div className="clean-list">
        {stories.map((story) => {
          const isDone = completedStoryIds.has(story.id);
          return (
            <div
              key={story.id}
              className={`clean-list-row${isDone ? ' done' : ''}`}
              onClick={() => onSelectStory(story.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectStory(story.id);
                }
              }}
            >
              <button
                type="button"
                className={`clean-row-check${isDone ? ' done' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleStoryComplete(story.id);
                }}
                title={isDone ? 'Marked complete (click to unmark)' : 'Mark story as complete'}
                aria-label={isDone ? `Unmark ${story.titleEn}` : `Mark ${story.titleEn} complete`}
              >
                {isDone ? <CheckCircle2 size={20} /> : <Circle size={20} />}
              </button>

              <div className="clean-row-main">
                <div className="clean-row-title-line">
                  <span className="clean-row-title zh">{story.titleZh}</span>
                  <span className="clean-row-sub">{story.titleEn}</span>
                  <span className="clean-row-sub">· {story.sentences.length} sentences</span>
                </div>
                <span className="clean-row-preview zh">
                  {story.keyWords.join(' · ')}
                </span>
              </div>

              <ChevronRight size={16} color="var(--text-muted)" />
            </div>
          );
        })}
      </div>
    </main>
  );
};
