import { Link } from "react-router-dom";
import type { DocsSession, DocsSheetLink, LearnDocsFile } from "../../../lib/data";
import CheckeredFlag from "./CheckeredFlag";
import {
  ROOT,
  entriesOf,
  entryHref,
  fmtDate,
  fmtDay,
  fmtWeekday,
  labOf,
  raceNumber,
  raceTitle,
  sessionHref,
  sessionsOf,
  tutorialLink,
} from "./docsFormat";
import { LINK } from "../learnStyles";

const TD =
  "px-5 py-4 align-top max-md:flex max-md:gap-4 max-md:px-0 max-md:py-1 max-md:before:w-20 max-md:before:shrink-0 max-md:before:font-mono max-md:before:text-small max-md:before:text-text-muted max-md:before:content-[attr(data-label)] max-md:empty:hidden";

const INLINE =
  "text-small text-text-muted underline decoration-ink-950/15 underline-offset-4 transition-colors hover:text-text-strong hover:decoration-[color:var(--m)] hover:decoration-2";

/** A title that is a link: ink, no underline until it is pointed at. */
const TITLE_LINK =
  "font-semibold text-text-strong underline decoration-transparent underline-offset-4 transition-colors hover:decoration-[color:var(--m)] hover:decoration-2";

/** Slides, video, notebook, repo and worksheet links, inline after the text they
 * belong to. A path on this site (the worksheets) opens in place; an outside
 * link opens in a new tab. */
function Inline({ links }: { links: DocsSheetLink[] }) {
  if (links.length === 0) return null;
  return (
    <span className="ml-2 inline-flex flex-wrap gap-x-2 gap-y-0.5 align-baseline">
      {links.map((l, i) => (
        <span key={l.url} className="whitespace-nowrap">
          {i > 0 && (
            <span aria-hidden="true" className="mr-2 text-text-muted">
              ·
            </span>
          )}
          {l.url.startsWith("/") ? (
            <a href={l.url} className={INLINE}>
              {l.label}
            </a>
          ) : (
            <a href={l.url} target="_blank" rel="noopener noreferrer" className={INLINE}>
              {l.label}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
        </span>
      ))}
    </span>
  );
}

/** A schedule cell of labs or deadlines: each entry links to its page, and a lab
 * also carries its template repository on GitHub. */
function Entries({ docs, cell, repo }: { docs: LearnDocsFile; cell: string; repo?: boolean }) {
  return (
    <>
      {entriesOf(cell).map((t) => {
        const href = entryHref(docs, t);
        const lab = repo ? labOf(docs, t) : null;
        return (
          <span key={t} className="block">
            {href ? (
              <Link to={href} className={LINK}>
                {t}
              </Link>
            ) : (
              t
            )}
            {lab && <Inline links={[{ label: "GitHub", url: lab.repo }]} />}
          </span>
        );
      })}
    </>
  );
}

function Row({ docs, s }: { docs: LearnDocsFile; s: DocsSession }) {
  const quiet = s.kind === "break" || s.kind === "office-hours";
  const href = sessionHref(docs, s) ?? entryHref(docs, s.title);
  // A worksheet or deck that a tutorial of the same row already carries is shown there, once.
  const tutorialUrls = new Set(s.tutorials.flatMap((t) => t.links.map((l) => l.url)));
  const lectureUrls = new Set(s.links.map((l) => l.url));
  const links = s.links.filter((l) => !tutorialUrls.has(l.url));
  const tutorials = s.tutorials.filter((t) => /^T\d+:/.test(t.text) || !t.links.some((l) => lectureUrls.has(l.url)));
  return (
    <tr
      className={`syl-row border-b border-ink-950/10 last:border-b-0 max-md:block max-md:px-4 max-md:py-4 ${
        s.kind === "project" ? "syl-row--project" : ""
      } ${quiet ? "text-text-muted" : ""}`}
    >
      <td data-label="Date" className={`${TD} whitespace-nowrap md:w-28`}>
        <div>
          <span className="block font-semibold tabular-nums text-text-strong">{fmtDay(s.date)}</span>
          <span className="block text-small text-text-muted">{fmtWeekday(s.date)}</span>
        </div>
      </td>
      <td data-label="Lecture" className={`${TD} md:w-[52%]`}>
        <div className="min-w-0">
          <p>
            {s.lecture !== null && <span className="syl-lt">L{s.lecture}</span>}
            {href ? (
              <Link to={href} className={TITLE_LINK}>
                {s.title}
              </Link>
            ) : (
              <span className={quiet ? "" : "font-semibold text-text-strong"}>{s.title}</span>
            )}
            <Inline links={links} />
          </p>
          {s.note && <p className="mt-1 text-small text-text-muted">{s.note}</p>}
          {tutorials.length > 0 && (
            <ul className="syl-sub mt-2.5 space-y-1.5 pl-3">
              {tutorials.map((t) => {
                const l = tutorialLink(docs, t);
                return (
                  <li key={t.text} className="text-small text-text-body">
                    {l?.page ? (
                      <Link to={l.to} className={LINK}>
                        {t.text}
                      </Link>
                    ) : (
                      t.text
                    )}
                    <Inline links={t.links} />
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </td>
      <td data-label="Lab out" className={`${TD} text-small`}>
        <div className="min-w-0">
          <Entries docs={docs} cell={s.out} repo />
        </div>
      </td>
      <td data-label="Due" className={`${TD} text-small`}>
        <div className="min-w-0">
          <Entries docs={docs} cell={s.due} />
        </div>
      </td>
    </tr>
  );
}

/** A race: its own block after the module it falls in, one amber for all of them. */
function RaceBlock({ docs, s }: { docs: LearnDocsFile; s: DocsSession }) {
  const n = raceNumber(s);
  const page = entryHref(docs, s.title);
  return (
    <section
      id={`syl-race-${n}`}
      aria-labelledby={`syl-race-h-${n}`}
      className="syl-R syl-mod syl-race scroll-mt-[calc(var(--spacing-nav)+1rem)]"
    >
      <div className="syl-mod__head">
        <span className="syl-chip" aria-hidden="true">
          <CheckeredFlag className="h-5 w-5" />
        </span>
        <h3 id={`syl-race-h-${n}`} className="font-display text-lead font-semibold text-text-strong">
          {page ? (
            <Link to={page} className={TITLE_LINK}>
              {raceTitle(s)}
            </Link>
          ) : (
            raceTitle(s)
          )}
        </h3>
      </div>
      <dl className="grid gap-x-8 gap-y-4 p-5 sm:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]">
        <div>
          <dt className="text-small text-text-muted">Date</dt>
          <dd className="mt-1 font-semibold text-text-strong">{fmtDate(s.date)}</dd>
        </div>
        {s.note && (
          <div>
            <dt className="text-small text-text-muted">Where and when</dt>
            <dd className="mt-1 text-text-body">{s.note}</dd>
          </div>
        )}
        {s.due && (
          <div>
            <dt className="text-small text-text-muted">Due</dt>
            <dd className="mt-1 text-text-body">
              <Entries docs={docs} cell={s.due} />
            </dd>
          </div>
        )}
      </dl>
    </section>
  );
}

/** The Fall 2026 outline: the module tables, each race as its own block after
 * the module it falls in, and the note under them. Shared by both syllabus pages. */
export default function SyllabusOutline({ docs }: { docs: LearnDocsFile }) {
  return (
    <>
    <nav aria-label="Jump to a module" className="mb-8 flex flex-wrap gap-2">
      {docs.outline.map((m) => (
        <a
          key={m.id}
          href={`#syl-${m.slug}`}
          className={`syl-${m.id} inline-flex min-h-9 items-center gap-2 rounded-pill border border-ink-950/15 py-1 pl-1 pr-4 text-small font-semibold text-text-strong transition-colors hover:border-rr-violet coarse:min-h-11`}
        >
          <span className="syl-chip !h-7 !w-7 !rounded-full text-small">{m.id}</span>
          <span className="hidden sm:inline">{m.short}</span>
        </a>
      ))}
    </nav>
    <div className="space-y-10">
      {docs.outline.map((m) => {
        const sessions = sessionsOf(docs, m.id);
        const rows = sessions.filter((s) => !(s.kind === "race" && raceNumber(s) !== null));
        const races = sessions.filter((s) => s.kind === "race" && raceNumber(s) !== null);
        return (
          <div key={m.id} className="space-y-10">
            <section
              id={`syl-${m.slug}`}
              aria-labelledby={`syl-h-${m.id}`}
              className={`syl-${m.id} syl-mod scroll-mt-[calc(var(--spacing-nav)+1rem)]`}
            >
              <div className="syl-mod__head">
                <span className="syl-chip" aria-hidden="true">
                  {m.id}
                </span>
                <div className="min-w-0">
                  <p className="text-eyebrow font-semibold uppercase tracking-[0.12em] text-text-muted">Module {m.id}</p>
                  <h3 id={`syl-h-${m.id}`} className="font-display text-lead font-semibold text-text-strong">
                    <Link to={`${ROOT}/${m.slug}`} className={TITLE_LINK}>
                      {m.title}
                    </Link>
                  </h3>
                </div>
              </div>
              <table className="w-full border-collapse text-left text-body max-md:block">
                <caption className="sr-only">{`Module ${m.id}: ${m.title}`}</caption>
                <thead className="max-md:sr-only">
                  <tr className="text-eyebrow uppercase tracking-[0.1em] text-text-muted">
                    <th scope="col" className="px-5 pb-3 pt-1 font-semibold">Date</th>
                    <th scope="col" className="px-5 pb-3 pt-1 font-semibold">Lecture</th>
                    <th scope="col" className="px-5 pb-3 pt-1 font-semibold">Lab out</th>
                    <th scope="col" className="px-5 pb-3 pt-1 font-semibold">Due</th>
                  </tr>
                </thead>
                <tbody className="max-md:block">
                  {rows.map((s) => (
                    <Row key={`${s.date}-${s.title}`} docs={docs} s={s} />
                  ))}
                </tbody>
              </table>
            </section>
            {races.map((s) => (
              <RaceBlock key={`${s.date}-${s.title}`} docs={docs} s={s} />
            ))}
          </div>
        );
      })}
    </div>
    <p className="mt-8 font-mono text-small text-text-muted">{docs.schedule_note}</p>
    </>
  );
}
