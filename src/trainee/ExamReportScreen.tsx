import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { ApiError, getExamReport, handleSessionError, type ExamReport, type ReportCell, type ReportTable, type SessionHandlers } from './api';
import { CheckMark, RatingDots, ScoreBar } from './ReportVisuals';
import { SectionResults } from './SectionResults';
import { s } from './strings';

// One practical exam as the finished report, read-only: pass or retake per section (no overall score) as bars against
// the pass mark, every rating as dots, every checklist item as a tick or a cross, and the examiner's comments. The same
// tables as the app and the PDF.

const cell = (c: ReportCell | undefined) => (c === undefined || c === '' ? '-' : String(c));
const dateText = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

// The report's cells are text, written by the API (pt7-academy, packages/db/src/rules/examReport.ts): a rating is
// "4/5", a checklist item "Yes" or "No", an exercise score "82.5/100", anything not given "-". A cell in another form
// is shown as text, so a change there costs the graphic, never the value.
const RATING = /^([0-5])\/5$/;
const OUT_OF_100 = /^(\d{1,3}(?:\.\d+)?)\/100$/;

/** A graded table's value as a graphic, or null to show it as text (a function, not a component: a component's element
 * is never null, so the caller could not fall back to the text). */
function reportGraphic(value: ReportCell | undefined): ReactNode | null {
  if (typeof value !== 'string') return null;
  const rating = RATING.exec(value);
  if (rating) return <RatingDots value={Number(rating[1])} />;
  if (value === 'Yes' || value === 'No') return <CheckMark done={value === 'Yes'} />;
  const score = OUT_OF_100.exec(value);
  if (score) {
    const n = Number(score[1]);
    return (
      <span className="trainee-exercise-score">
        <ScoreBar score={n} />
        <span>{n}</span>
      </span>
    );
  }
  return null;
}

function Table({ table }: { table: ReportTable }) {
  // When the first column is named after the table, the second column's header says what was graded, and its values
  // are grades, shown as graphics. The session details ("Detail", "Value") are typed in by the examiner: text.
  const graded = table.head[0] === table.title;
  const subtitle = graded ? cell(table.head[1]) : null;
  return (
    <div className="trainee-card">
      <p className="trainee-table-title">{table.title}</p>
      {subtitle && <p className="trainee-entry-meta trainee-tight">{subtitle}</p>}
      <dl className="trainee-rows">
        {table.rows.map(([label, value], i) => (
          <div key={i}>
            <dt>{cell(label)}</dt>
            <dd>{(graded && reportGraphic(value)) || cell(value)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function ExamReportScreen({ id, handlers }: { id: string; handlers: SessionHandlers }) {
  const { onEnded, onPasswordRequired } = handlers;
  const [exam, setExam] = useState<ExamReport | null>(null);
  const [error, setError] = useState<'none' | 'notFound' | 'failed'>('none');

  const load = useCallback(() => {
    setError('none');
    getExamReport(id)
      .then(setExam)
      .catch((err: unknown) => {
        if (handleSessionError(err, { onEnded, onPasswordRequired })) return;
        setError(err instanceof ApiError && (err.status === 404 || err.status === 403) ? 'notFound' : 'failed');
      });
  }, [id, onEnded, onPasswordRequired]);

  useEffect(load, [load]);
  useEffect(() => {
    window.scrollTo(0, 0); // in a block: newer browsers return a promise here, which React would take for a clean-up
  }, []);

  const back = (
    <a className="trainee-back" href="#overview">
      ‹ {s.nav.overview}
    </a>
  );

  if (error === 'notFound') {
    return (
      <div>
        {back}
        <p className="trainee-card">{s.report.notFound}</p>
      </div>
    );
  }
  if (error === 'failed') {
    return (
      <div>
        {back}
        <div className="trainee-card">
          <p>{s.unavailable}</p>
          <button type="button" className="trainee-secondary" onClick={load}>
            {s.retry}
          </button>
        </div>
      </div>
    );
  }
  if (!exam) return <p role="status">{s.loading}</p>;

  return (
    <article>
      {back}
      <p className="kicker">{s.report.eyebrow(dateText(exam.examDate))}</p>
      <h3 className="trainee-series-title">{exam.rubricName}</h3>
      <section className="trainee-card">
        <div className="trainee-score-row">
          <span className={`trainee-badge ${exam.passed ? 'passed' : 'not-passed'}`}>{exam.passed ? s.overview.exams.passed : s.overview.exams.notPassed}</span>
          <span className="trainee-entry-meta">{s.overview.exams.passMark(exam.passMark)}</span>
        </div>
        <p className="trainee-entry-meta trainee-spaced">{[exam.courseLevel, s.overview.exams.attempt(exam.attempt)].filter(Boolean).join(' · ')}</p>
      </section>

      <h3>{s.report.summary}</h3>
      <div className="trainee-card">
        <SectionResults sections={exam.sectionResults} passMark={exam.passMark} />
      </div>

      {exam.report.sections.map((section) => (
        <section key={section.title}>
          <h3>{section.title}</h3>
          {section.tables.map((table, i) => (
            <Table key={i} table={table} />
          ))}
          {section.comments && (
            <div className="trainee-card">
              <p className="trainee-table-title">{s.report.examinerComments}</p>
              <p className="trainee-comments">{section.comments}</p>
            </div>
          )}
        </section>
      ))}

      {exam.report.finalComments && (
        <section>
          <h3>{s.report.finalComments}</h3>
          <p className="trainee-card trainee-comments">{exam.report.finalComments}</p>
        </section>
      )}
    </article>
  );
}
