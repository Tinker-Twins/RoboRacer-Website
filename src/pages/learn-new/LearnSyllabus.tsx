import { useOutletContext } from "react-router-dom";
import type { LearnDocsFile } from "../../lib/data";
import { DocPage, DocHeader, DocSection, Glance } from "../../components/learn/docs/DocParts";
import SyllabusOutline from "../../components/learn/docs/SyllabusOutline";
import { ROOT, fmtDate } from "../../components/learn/docs/docsFormat";
import { LINK } from "../../components/learn/learnStyles";

const TOC = [
  { id: "syl-how", label: "How it runs" },
  { id: "syl-outline", label: "Fall 2026 outline" },
];

export default function LearnSyllabus() {
  const docs = useOutletContext<LearnDocsFile>();
  const { syllabus, meta } = docs;

  return (
    <DocPage toc={TOC}>
      <DocHeader crumbs={[{ label: "Learn", href: ROOT }, { label: "Syllabus" }]} title="Syllabus" lead={syllabus.lead}>
        <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-body">
          <a href={meta.sheet_url} target="_blank" rel="noopener noreferrer" className={LINK}>
            Open the outline sheet
            <span aria-hidden="true"> ↗</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
        <Glance
          items={[
            { label: "Term", value: `${fmtDate(docs.schedule[0].date)} to ${fmtDate(docs.schedule[docs.schedule.length - 1].date)}` },
            { label: "Modules", value: String(docs.outline.length) },
            { label: "Races", value: String(docs.schedule.filter((s) => s.kind === "race").length) },
          ]}
        />
      </DocHeader>

      <DocSection id="syl-how" title="How the course runs" lead="Four parts work together.">
        <ol className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {syllabus.components.map((c) => (
            <li key={c.title} className="rule-card p-5 pt-6">
              <h3 className="font-display text-lead font-semibold text-text-strong">{c.title}</h3>
              <p className="mt-2 text-body text-text-body">{c.body}</p>
            </li>
          ))}
        </ol>
      </DocSection>

      <DocSection
        id="syl-outline"
        title={syllabus.outline_title}
        lead="Every session, by module. Each lecture lists its slides, video and worksheet beside its name, and its tutorials under it. Races stand apart, after the module they fall in."
      >
        <SyllabusOutline docs={docs} />
      </DocSection>
    </DocPage>
  );
}
