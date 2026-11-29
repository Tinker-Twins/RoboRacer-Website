import { Link, useOutletContext, useParams } from "react-router-dom";
import type { DocsLabInfo, LearnDocsFile } from "../../lib/data";
import Button from "../../components/ui/Button";
import { DocPage, DocHeader, DocSection, Glance } from "../../components/learn/docs/DocParts";
import GithubMark from "../../components/learn/docs/GithubMark";
import { ROOT, fmtDay, labHref, labsOf } from "../../components/learn/docs/docsFormat";
import { LINK } from "../../components/learn/learnStyles";
import LearnDoc from "./LearnDoc";

/** What the sheet and the lab READMEs say about one lab, in one shape for all of them. */
function facts(docs: LearnDocsFile, lab: DocsLabInfo) {
  const sheet = labsOf(docs, docs.schedule).find((l) => l.number === lab.number);
  const rubric = docs.grading.rubric.labs.find((l) => l.number === lab.number);
  const points = rubric ? rubric.items.filter((i) => !i.bonus).reduce((n, i) => n + i.points, 0) : null;
  const bonus = rubric ? rubric.items.some((i) => i.bonus) : false;
  return {
    out: sheet ? fmtDay(sheet.out) : "See the schedule",
    due: sheet?.due ? fmtDay(sheet.due) : "See the schedule",
    optional: !!sheet?.optional,
    format: lab.team ? "Team" : "Individual",
    points: points === null ? "In the handout" : `${points}${bonus ? " + bonus" : ""}`,
  };
}

const LABS_INDEX = `${ROOT}/doc/assignments/labs/index`;
const repoName = (repo: string) => repo.replace("https://github.com/", "");

/** The repository, shown as the lab's one call to action. */
function RepoCard({ lab }: { lab: DocsLabInfo }) {
  return (
    <div className="rule-card flex flex-wrap items-center justify-between gap-x-8 gap-y-5 p-6 pt-7">
      <div className="flex min-w-0 items-start gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-media bg-ink-950 text-white">
          <GithubMark className="h-7 w-7" />
        </span>
        <div className="min-w-0">
          <p className="font-mono text-body font-semibold text-text-strong [overflow-wrap:anywhere]">{repoName(lab.repo)}</p>
          <p className="mt-1 max-w-[52ch] text-body text-text-body">
            The handout (the README) and the starter code for Lab {lab.number} are in this template repository.
          </p>
        </div>
      </div>
      <Button href={lab.repo} target="_blank" rel="noopener noreferrer">
        Open on GitHub <span aria-hidden="true">↗</span>
        <span className="sr-only"> (opens in a new tab)</span>
      </Button>
    </div>
  );
}

function LabPage({ lab }: { lab: DocsLabInfo }) {
  const docs = useOutletContext<LearnDocsFile>();
  const f = facts(docs, lab);
  const at = docs.labs.findIndex((l) => l.number === lab.number);
  const prev = docs.labs[at - 1];
  const next = docs.labs[at + 1];
  const rubric = docs.grading.rubric.labs.some((l) => l.number === lab.number);

  return (
    <DocPage
      toc={[
        { id: "lab-repo", label: "Template on GitHub" },
        { id: "lab-learn", label: "What you will learn" },
        { id: "lab-grade", label: "How it is graded" },
      ]}
    >
      <DocHeader
        crumbs={[{ label: "Learn", href: ROOT }, { label: "Labs", href: LABS_INDEX }, { label: `Lab ${lab.number}` }]}
        title={
          <>
            <span className="mb-3 block font-mono text-small font-medium text-text-muted">
              Lab {lab.number}
              {f.optional ? " · Optional" : ""}
            </span>
            {lab.title}
          </>
        }
        lead={lab.summary}
      >
        <Glance
          items={[
            { label: "Handed out", value: f.out },
            { label: "Due", value: f.due },
            { label: "Format", value: f.format },
            { label: "Points", value: f.points },
          ]}
        />
      </DocHeader>

      <DocSection id="lab-repo" title="Template on GitHub">
        <RepoCard lab={lab} />
      </DocSection>

      <DocSection id="lab-learn" title="What you will learn">
        <ul className="divide-y divide-ink-950/10 border-y border-ink-950/10">
          {lab.goals.map((g) => (
            <li key={g} className="py-3 text-body text-text-body">
              {g}
            </li>
          ))}
        </ul>
      </DocSection>

      <DocSection id="lab-grade" title="How it is graded">
        <p className="max-w-[62ch] text-body text-text-body">
          {lab.submit}{" "}
          {rubric && (
            <Link to={`${ROOT}/grading#grade-lab-${lab.number}`} className={LINK}>
              See the rubric for Lab {lab.number}.
            </Link>
          )}
        </p>
      </DocSection>

      <nav aria-label="Previous and next lab" className="flex flex-wrap items-center justify-between gap-4 border-t border-ink-950/10 pt-6 text-body">
        {prev ? (
          <Link to={labHref(prev.number)} className={LINK}>
            ← Lab {prev.number}: {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link to={labHref(next.number)} className={LINK}>
            Lab {next.number}: {next.title} →
          </Link>
        )}
      </nav>
    </DocPage>
  );
}

/** All the labs, one card each: the same facts, and the repository link on every one. */
function LabIndex() {
  const docs = useOutletContext<LearnDocsFile>();
  return (
    <DocPage toc={[{ id: "labs-all", label: "All labs" }]}>
      <DocHeader
        crumbs={[{ label: "Learn", href: ROOT }, { label: "Labs" }]}
        title="Labs"
        lead="Hands-on assignments, done outside class. Each lab has a template repository on GitHub with its handout and starter code."
      />
      <DocSection id="labs-all" title="All labs">
        <ul className="grid gap-5 md:grid-cols-2">
          {docs.labs.map((lab) => {
            const f = facts(docs, lab);
            return (
              <li key={lab.number} className="rule-card flex flex-col p-5 pt-6">
                <p className="font-mono text-small text-text-muted">
                  Lab {lab.number}
                  {f.optional ? " · Optional" : ""} · {f.format}
                </p>
                <h3 className="mt-1 font-display text-lead font-semibold text-text-strong">
                  <Link to={labHref(lab.number)} className={LINK}>
                    {lab.title}
                  </Link>
                </h3>
                <p className="mt-2 flex-1 text-body text-text-body">{lab.summary}</p>
                <p className="mt-3 text-small text-text-muted">
                  Out {f.out} · Due {f.due}
                </p>
                <a
                  href={lab.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 self-start rounded-btn border border-ink-950/20 px-3 py-1.5 text-small font-semibold text-text-strong transition-colors hover:border-rr-violet hover:text-rr-violet-deep"
                >
                  <GithubMark className="h-4 w-4" />
                  GitHub
                  <span className="sr-only">: {repoName(lab.repo)} (opens in a new tab)</span>
                </a>
              </li>
            );
          })}
        </ul>
      </DocSection>
    </DocPage>
  );
}

/** /learn-new/doc/assignments/labs/<id>: the lab list, a lab, or (the solutions page) the exported doc. */
export default function LearnLabRoute() {
  const docs = useOutletContext<LearnDocsFile>();
  const { labId = "" } = useParams();
  if (labId === "index") return <LabIndex />;
  const n = Number(/^lab(\d+)$/.exec(labId)?.[1]);
  const lab = docs.labs.find((l) => l.number === n);
  return lab ? <LabPage lab={lab} /> : <LearnDoc docKey={`assignments/labs/${labId}`} />;
}
