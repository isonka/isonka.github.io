import type { SectionResult } from './api';
import { ScoreBar } from './ReportVisuals';
import { s } from './strings';

// A practical exam's result per section: its score as a number and as a bar with the pass mark on it, and
// "Retake required" when it is below the pass mark. No overall score (owner, 2026-12-05).
// `sections` may be missing from an API version older than 2026-12-05 (a rollback): then nothing is listed.
export function SectionResults({ sections, passMark, className = '' }: { sections: SectionResult[] | undefined; passMark: number; className?: string }) {
  return (
    <ul className={`trainee-section-results ${className}`.trim()}>
      {(sections ?? []).map((section) => (
        <li key={section.key}>
          <span className="trainee-section-name">
            {section.title}
            {section.retakeRequired && <span className="trainee-badge not-passed trainee-retake">{s.overview.exams.retakeRequired}</span>}
          </span>
          <span className="trainee-section-score">{s.overview.exams.sectionScore(section.score)}</span>
          <ScoreBar score={section.score} passMark={passMark} />
        </li>
      ))}
    </ul>
  );
}
