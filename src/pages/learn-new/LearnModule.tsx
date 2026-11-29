import { Link, Navigate, useOutletContext, useParams } from "react-router-dom";
import type { DocsSession, LearnDocsFile } from "../../lib/data";
import { DocPage, DocHeader, DocSection, Glance } from "../../components/learn/docs/DocParts";
import {
  ROOT,
  entryHref,
  fmtDate,
  fmtDay,
  labsOf,
  numberedLectures,
  sessionHref,
  sessionsOf,
} from "../../components/learn/docs/docsFormat";
import { LINK, pad2 } from "../../components/learn/learnStyles";

const TOC = [{ id: "mod-lectures", label: "Week by week" }];
const TOC_LABS = [...TOC, { id: "mod-labs", label: "Labs" }];

function SessionRow({ docs, s }: { docs: LearnDocsFile; s: DocsSession }) {
  const lecture = s.lecture !== null;
  const href = sessionHref(docs, s) ?? entryHref(docs, s.title);
  const live = !!href;
  const extras = [s.tutorial, s.out && `Out: ${s.out}`, s.due && `Due: ${s.due}`].filter(Boolean) as string[];

  const body = (
    <>
      <span
        className={`font-mono tabular-nums ${
          lecture ? "text-display-s font-semibold text-text-strong" : "text-small text-text-muted"
        }`}
      >
        {lecture ? pad2(s.lecture as number) : "·"}
      </span>
      <span className="min-w-0">
        <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span
            className={`${lecture ? "text-lead font-semibold text-text-strong" : "text-body text-text-body"} ${
              live ? "underline decoration-ink-950/25 underline-offset-4 group-hover:decoration-rr-violet group-hover:decoration-2" : ""
            }`}
          >
            {s.title}
          </span>
        </span>
        {extras.length > 0 && (
          <span className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-small text-text-body">
            {extras.map((e) => (
              <span key={e}>{e}</span>
            ))}
          </span>
        )}
        {s.materials.length > 0 && (
          <span className="mt-1.5 block font-mono text-small text-text-muted">{s.materials.join(" · ")}</span>
        )}
      </span>
      <span className="text-right font-mono text-small text-text-muted">
        {fmtDate(s.date)}
        <span className={`mt-1 block ${live ? "font-semibold text-rr-violet-deep" : ""}`}>
          {live ? "Open →" : ""}
        </span>
      </span>
    </>
  );

  const grid = "grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 gap-y-2 py-5 sm:grid-cols-[3.5rem_minmax(0,1fr)_auto] sm:gap-x-6";
  return live ? (
    <Link
      to={href as string}
      className={`group ${grid} -mx-4 rounded-media px-4 transition-colors hover:bg-paper-100`}
    >
      {body}
    </Link>
  ) : (
    <div className={`${grid} ${lecture ? "" : "opacity-100"}`}>{body}</div>
  );
}

export default function LearnModule() {
  const docs = useOutletContext<LearnDocsFile>();
  const { moduleSlug } = useParams();
  const mod = docs.outline.find((m) => m.slug === moduleSlug);
  if (!mod) return <Navigate to={ROOT} replace />;

  const sessions = sessionsOf(docs, mod.id);
  const lectures = numberedLectures(sessions);
  const labs = labsOf(docs, sessions);
  const first = sessions[0]?.date;
  const last = sessions[sessions.length - 1]?.date;

  return (
    <DocPage toc={labs.length > 0 ? TOC_LABS : TOC}>
      <DocHeader
        crumbs={[{ label: "Learn", href: ROOT }, { label: `Module ${mod.id}` }]}
        title={
          <>
            <span className="mb-5 block w-14">
              <span className="flex h-14 w-14 items-center justify-center rounded-btn border border-ink-950/15 bg-paper-50 font-mono text-display-s font-semibold text-text-strong">
                {mod.id}
              </span>
              <span aria-hidden="true" className="mt-1.5 block h-0.5 w-14 bg-gradient-scale" />
            </span>
            {mod.title}
          </>
        }
        lead={mod.summary}
      >
        <Glance
          items={[
            { label: "Lectures", value: String(lectures.length) },
            { label: "Labs", value: labs.length ? `${labs.length} (Lab ${labs[0].number} to ${labs[labs.length - 1].number})` : "None" },
            { label: "Runs", value: first && last ? `${fmtDay(first)} to ${fmtDay(last)}` : "" },
          ]}
        />
      </DocHeader>

      <DocSection
        id="mod-lectures"
        title="Week by week"
        lead="Lectures are numbered; tutorials and recitations sit between them."
      >
        <ol className="divide-y divide-ink-950/10 border-y border-ink-950/10">
          {sessions.map((s) => (
            <li key={`${s.date}-${s.title}`}>
              <SessionRow docs={docs} s={s} />
            </li>
          ))}
        </ol>
      </DocSection>

      {labs.length > 0 && (
      <DocSection id="mod-labs" title="Labs" lead="Handed out in class, done outside it.">
        <ul className="divide-y divide-ink-950/10 border-y border-ink-950/10">
          {labs.map((l) => (
            <li key={l.number} className="grid grid-cols-[4rem_minmax(0,1fr)] gap-x-4 gap-y-1 py-4 sm:grid-cols-[4rem_minmax(0,1fr)_auto]">
              <span className="font-mono text-small font-semibold text-text-strong">Lab {l.number}</span>
              {(() => {
                const to = entryHref(docs, `${l.optional ? "Optional " : ""}Lab ${l.number}: ${l.title}`);
                const name = `${l.optional ? "Optional: " : ""}${l.title}`;
                return to ? (
                  <Link to={to} className={`${LINK} text-body font-semibold`}>
                    {name}
                  </Link>
                ) : (
                  <span className="text-body font-semibold text-text-strong">{name}</span>
                );
              })()}
              <span className="col-start-2 font-mono text-small text-text-muted sm:col-start-3 sm:text-right">
                {docs.labs.find((x) => x.number === l.number) && (
                  <a
                    href={docs.labs.find((x) => x.number === l.number)?.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mr-3 font-sans text-small text-rr-violet-deep underline decoration-rr-violet/30 underline-offset-4 hover:decoration-rr-violet hover:decoration-2"
                  >
                    GitHub
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
                Out {fmtDay(l.out)}
                {l.due ? ` · Due ${fmtDay(l.due)}` : ""}
              </span>
            </li>
          ))}
        </ul>
      </DocSection>
      )}
    </DocPage>
  );
}
