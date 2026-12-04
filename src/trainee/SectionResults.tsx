import type { SectionResult } from './api';
import { s } from './strings';

// A practical exam's result per section: its score, and "Retake required" when it is below the pass mark.
// No overall score (owner, 2026-12-05).
// `sections` may be missing from an API version older than 2026-12-05 (a rollback): then nothing is listed.
export function SectionResults({ sections, className = '' }: { sections: SectionResult[] | undefined; className?: string }) {
  return (
    <dl className={`trainee-rows trainee-section-results ${className}`.trim()}>
      {(sections ?? []).map((section) => (
        <div key={section.key}>
          <dt>
            {section.title}
            {section.retakeRequired && <span className="trainee-badge not-passed trainee-retake">{s.overview.exams.retakeRequired}</span>}
          </dt>
          <dd>{s.overview.exams.sectionScore(section.score)}</dd>
        </div>
      ))}
    </dl>
  );
}
