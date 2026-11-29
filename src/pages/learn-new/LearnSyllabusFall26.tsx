import { useOutletContext } from "react-router-dom";
import type { DocsPerson, LearnDocsFile } from "../../lib/data";
import { DocPage, DocHeader, DocSection } from "../../components/learn/docs/DocParts";
import SyllabusOutline from "../../components/learn/docs/SyllabusOutline";
import { ROOT } from "../../components/learn/docs/docsFormat";
import { LINK } from "../../components/learn/learnStyles";

const TOC = [
  { id: "fs-about", label: "Course description" },
  { id: "fs-instructor", label: "Instructor" },
  { id: "fs-team", label: "Course team" },
  { id: "fs-links", label: "Course links" },
  { id: "fs-outline", label: "Fall 2026 outline" },
  { id: "fs-grading", label: "Grading policy" },
];

/** The fill of each grading segment: the five module hues from the outline, then ink. */
const SEGMENTS = ["syl-A", "syl-B", "syl-C", "syl-D", "syl-R", "syl-E"];

function Photo({ person, size }: { person: DocsPerson; size: number }) {
  return (
    <img
      src={person.photo}
      alt={`Photo of ${person.name}`}
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      className="shrink-0 rounded-media border border-ink-950/10 bg-paper-100 object-cover"
      style={{ width: size, height: size }}
    />
  );
}

function Mail({ email }: { email: string }) {
  return (
    <a href={`mailto:${email}`} className={`${LINK} [overflow-wrap:anywhere]`}>
      {email}
    </a>
  );
}

/** The Fall 2026 syllabus: the course in a paragraph, who teaches it and when, how it is graded,
 * where to find things, then the full schedule. The outline table is the one /learn-new/syllabus
 * shows too (SyllabusOutline). */
export default function LearnSyllabusFall26() {
  const docs = useOutletContext<LearnDocsFile>();
  const { fall26: f, meta, syllabus } = docs;
  const i = f.instructor;

  return (
    <DocPage toc={TOC}>
      <DocHeader
        crumbs={[{ label: "Learn", href: ROOT }, { label: "Syllabus, Fall 2026" }]}
        title={
          <>
            <span className="mb-3 block font-mono text-small font-medium text-text-muted">
              {f.university} · {f.code} · {f.term}
            </span>
            {f.title}
          </>
        }
        lead={f.description[0]}
      >
        <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-body">
          <a href={meta.sheet_url} target="_blank" rel="noopener noreferrer" className={LINK}>
            Open the outline sheet
            <span aria-hidden="true"> ↗</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </DocHeader>

      <DocSection id="fs-about" title="Course Description">
        <p className="max-w-[72ch] text-lead text-text-body">{f.description[1]}</p>
        <div className="mt-8 grid items-start gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div className="rule-card p-5 pt-6">
            <h3 className="text-small font-bold uppercase tracking-[0.1em] text-text-muted">Details</h3>
            <dl className="mt-3 grid gap-x-6 gap-y-3 sm:grid-cols-2">
              {f.details.map((d) => (
                <div key={d.label}>
                  <dt className="text-small text-text-muted">{d.label}</dt>
                  <dd className="text-body font-semibold text-text-strong">{d.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 border-t border-ink-950/10 pt-3 text-small text-text-body">
              {f.registration.note}{" "}
              <a href={f.registration.url} target="_blank" rel="noopener noreferrer" className={LINK}>
                {f.registration.label}
                <span aria-hidden="true"> ↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </p>
          </div>
          <div className="rule-card p-5 pt-6">
            <h3 className="text-small font-bold uppercase tracking-[0.1em] text-text-muted">Prerequisites</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {f.prerequisites.map((p) => (
                <li key={p} className="rounded-pill border border-ink-950/15 px-3 py-1 text-small text-text-body">
                  {p}
                </li>
              ))}
            </ul>
            <h3 className="mt-5 text-small font-bold uppercase tracking-[0.1em] text-text-muted">Counts toward</h3>
            <ul className="mt-2 space-y-1 text-small text-text-body">
              {f.attributes.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </div>
        </div>
      </DocSection>

      <DocSection id="fs-instructor" title="Instructor">
        <div className="rule-card grid gap-8 p-6 pt-8 sm:grid-cols-[auto_minmax(0,1fr)]">
          <Photo person={i} size={176} />
          <div className="min-w-0">
            <h3 className="font-display text-display-s font-semibold text-text-strong">{i.name}</h3>
            <p className="mt-1 text-lead text-text-body">{i.role}</p>
            <p className="mt-1 text-small text-text-muted">{i.department}</p>
            <ul className="mt-4 space-y-1 text-body text-text-body">
              {i.titles.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <dl className="mt-6 grid gap-x-8 gap-y-4 border-t border-ink-950/10 pt-5 sm:grid-cols-2">
              <div>
                <dt className="text-small text-text-muted">Office hours</dt>
                <dd className="mt-1 font-semibold text-text-strong">{i.office_hours}</dd>
              </div>
              <div>
                <dt className="text-small text-text-muted">Office and lab</dt>
                <dd className="mt-1 text-text-body">
                  Office {i.office}, lab {i.lab}
                </dd>
              </div>
              <div>
                <dt className="text-small text-text-muted">Email</dt>
                <dd className="mt-1">
                  <Mail email={i.email} />
                </dd>
              </div>
              <div>
                <dt className="text-small text-text-muted">Web</dt>
                <dd className="mt-1">
                  <a href={i.web} target="_blank" rel="noopener noreferrer" className={LINK}>
                    {i.web.replace("https://", "")}
                    <span aria-hidden="true"> ↗</span>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </DocSection>

      <DocSection id="fs-team" title="Course team" lead="Your TAs: write to them first.">
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {f.team.map((t) => (
            <li key={t.email} className="rule-card flex flex-col items-start gap-4 p-5 pt-7">
              <Photo person={t} size={96} />
              <div className="min-w-0">
                <h3 className="font-display text-lead font-semibold text-text-strong">{t.name}</h3>
                <p className="mt-1 text-small">
                  <Mail email={t.email} />
                </p>
              </div>
            </li>
          ))}
        </ul>
      </DocSection>

      <DocSection id="fs-links" title="Course links" lead="Bookmark these.">
        <ul className="grid gap-5 sm:grid-cols-2">
          {f.links.map((l) => (
            <li key={l.url} className="rule-card p-5 pt-6">
              <a href={l.url} target="_blank" rel="noopener noreferrer" className={`${LINK} font-display text-lead font-semibold`}>
                {l.label}
                <span aria-hidden="true"> ↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <p className="mt-1 text-small text-text-muted">{l.note}</p>
            </li>
          ))}
        </ul>
      </DocSection>

      <DocSection id="fs-outline" title={syllabus.outline_title}>
        <SyllabusOutline docs={docs} />
      </DocSection>

      <DocSection id="fs-grading" title="Grading Policy" lead="How your grade is made up.">
        <div aria-hidden="true" className="mb-6 flex h-3 overflow-hidden rounded-pill">
          {f.grading.map((g, n) => (
            <span key={g.title} className={SEGMENTS[n % SEGMENTS.length]} style={{ width: `${g.pct}%`, background: "var(--m)" }} />
          ))}
        </div>
        <ol className="divide-y divide-ink-950/10 border-y border-ink-950/10">
          {f.grading.map((g, n) => (
            <li key={g.title} className={`${SEGMENTS[n % SEGMENTS.length]} grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-5 gap-y-1 py-5`}>
              <span className="font-display text-display-s font-semibold tabular-nums text-text-strong">
                {g.pct}
                <span className="text-lead">%</span>
              </span>
              <div className="min-w-0">
                <h3 className="text-lead font-semibold text-text-strong">
                  <span aria-hidden="true" className="mr-2 inline-block h-2.5 w-2.5 rounded-full align-middle" style={{ background: "var(--m)" }} />
                  {g.title}
                </h3>
                <p className="mt-1 max-w-[70ch] text-body text-text-body">{g.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </DocSection>
    </DocPage>
  );
}
