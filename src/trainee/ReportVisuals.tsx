import { s } from './strings';

// Graphics for a practical exam's results: a bar with the pass mark, five dots for a rating, a tick or a cross for a
// checklist item. Each one stands next to its number or carries the words for screen readers, so nothing is told by
// colour or shape alone.

/** A 0-100 score as a bar. With a pass mark: a line at the mark, and the bar in the error colour below it. */
export function ScoreBar({ score, passMark }: { score: number; passMark?: number }) {
  const below = passMark !== undefined && score < passMark;
  return (
    <span className={`trainee-meter${below ? ' below' : ''}`} aria-hidden="true">
      <span style={{ width: `${Math.min(100, Math.max(0, score))}%` }} />
      {passMark !== undefined && <i style={{ left: `${Math.min(100, Math.max(0, passMark))}%` }} />}
    </span>
  );
}

export function RatingDots({ value, max = 5 }: { value: number; max?: number }) {
  return (
    <span className="trainee-rating" role="img" aria-label={s.report.rating(value, max)}>
      {Array.from({ length: max }, (_, i) => (
        <span key={i} className={i < value ? 'on' : undefined} />
      ))}
      <span className="trainee-rating-text" aria-hidden="true">
        {value}/{max}
      </span>
    </span>
  );
}

export function CheckMark({ done }: { done: boolean }) {
  return (
    <span className={`trainee-tick ${done ? 'yes' : 'no'}`}>
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
        {done ? <polyline points="3,8.5 6.5,12 13,4.5" /> : <path d="M4 4l8 8M12 4l-8 8" />}
      </svg>
      <span>{done ? s.report.yes : s.report.no}</span>
    </span>
  );
}
