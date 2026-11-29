import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import type { DocsNavItem, LearnDocsFile } from "../../../lib/data";
import CheckeredFlag from "./CheckeredFlag";
import { ROOT, courseBlocks, moduleOfPath, type RailLeaf, type RailLecture } from "./docsFormat";

const EYEBROW = "mb-2 px-3 text-eyebrow font-semibold uppercase tracking-[0.12em] text-text-muted";
const ROW =
  "flex items-baseline gap-3 rounded-btn px-3 py-1.5 text-small transition-colors duration-[var(--duration-fast)] motion-reduce:transition-none";
const ROW_ON = "bg-rr-violet/10 font-semibold text-rr-violet-deep";
const ROW_OFF = "text-text-body hover:bg-paper-100 hover:text-text-strong";

const matches = (it: DocsNavItem, pathname: string, folder: boolean) =>
  it.to === "/learn-new"
    ? pathname === it.to
    : pathname === it.to || (folder && it.to.endsWith("/index") && pathname.startsWith(it.to.slice(0, -"index".length)));

function Row({ it, pathname, folder }: { it: DocsNavItem; pathname: string; folder?: boolean }) {
  const active = matches(it, pathname, !!folder);
  return (
    <Link to={it.to} aria-current={active ? "page" : undefined} className={`${ROW} ${active ? ROW_ON : ROW_OFF}`}>
      {it.title}
    </Link>
  );
}

/** A leaf or lecture target: a page of this site, a plain path (the worksheets
 * under /learn), or an outside link that opens in a new tab. */
function Target({ to, className, current, children }: { to: string; className: string; current?: boolean; children: React.ReactNode }) {
  if (to.startsWith(ROOT)) {
    return (
      <Link to={to} aria-current={current ? "page" : undefined} className={className}>
        {children}
      </Link>
    );
  }
  if (to.startsWith("/")) {
    return (
      <a href={to} className={className}>
        {children}
      </a>
    );
  }
  return (
    <a href={to} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <span aria-hidden="true" className="text-text-muted"> ↗</span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/** One tutorial or lab that follows a lecture in the schedule. */
function Leaf({ leaf, pathname }: { leaf: RailLeaf; pathname: string }) {
  const active = !!leaf.to && pathname === leaf.to;
  const cls = `${ROW} py-1 ${leaf.kind === "lab" && !active ? "font-medium text-text-strong hover:bg-paper-100" : active ? ROW_ON : ROW_OFF}`;
  return leaf.to ? (
    <Target to={leaf.to} className={cls} current={active}>
      <span className="sr-only">{leaf.kind === "tutorial" ? "Tutorial: " : "Lab: "}</span>
      {leaf.label}
    </Target>
  ) : (
    <span className={`${ROW} py-1 text-text-muted`}>{leaf.label}</span>
  );
}

function LectureRow({ l, pathname }: { l: RailLecture; pathname: string }) {
  const active = !!l.to && pathname === l.to;
  const body = (
    <>
      <span
        aria-hidden="true"
        className={`w-7 shrink-0 text-right text-eyebrow font-bold tabular-nums ${active ? "text-rr-violet-deep" : "text-text-muted"}`}
      >
        {l.num !== null ? `L${l.num}` : ""}
      </span>
      <span>
        {l.num !== null && <span className="sr-only">Lecture {l.num}: </span>}
        {l.title}
      </span>
    </>
  );
  return l.to ? (
    <Link to={l.to} aria-current={active ? "page" : undefined} className={`${ROW} ${active ? ROW_ON : ROW_OFF}`}>
      {body}
    </Link>
  ) : (
    <span className={`${ROW} text-text-muted`}>{body}</span>
  );
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className={`h-4 w-4 transition-transform duration-[var(--duration-fast)] motion-reduce:transition-none ${open ? "rotate-90" : ""}`}
    >
      <path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * The side panel. The docs' own groups run down it as plain links. Modules
 * are listed by their full names, each one collapsible; the module you are in
 * is open, and its lectures show their tutorials and labs in the order the
 * schedule gives them. Each race stands as a heading right after the module
 * it falls in. Below lg it sits behind a "Course menu" button.
 */
export default function DocsRail({ docs }: { docs: LearnDocsFile }) {
  const { pathname } = useLocation();
  const [menu, setMenu] = useState(false);
  const blocks = useMemo(() => courseBlocks(docs), [docs]);
  const current = moduleOfPath(pathname, docs);
  const [open, setOpen] = useState<Set<string>>(() => new Set([current ?? "A"]));

  // Walking into a module opens it; the reader's own toggles stay as they are.
  useEffect(() => {
    if (current) setOpen((o) => (o.has(current) ? o : new Set(o).add(current)));
  }, [current]);

  const toggle = (id: string) =>
    setOpen((o) => {
      const n = new Set(o);
      if (!n.delete(id)) n.add(id);
      return n;
    });

  const modules = (
    <div>
      <p className={EYEBROW}>Modules</p>
      <ul className="space-y-1">
        {blocks.map((b) => {
          if (b.type === "race") {
            const active = !!b.to && pathname === b.to;
            const inner = (
              <>
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-btn bg-rr-race/25 text-text-strong">
                  <CheckeredFlag className="h-4 w-4" />
                </span>
                <span>{b.title}</span>
              </>
            );
            return (
              <li key={`race-${b.n}`}>
                {b.to ? (
                  <Link
                    to={b.to}
                    aria-current={active ? "page" : undefined}
                    className={`${ROW} items-center border-l-2 border-rr-race font-semibold ${active ? ROW_ON : "text-text-strong hover:bg-paper-100"}`}
                  >
                    {inner}
                  </Link>
                ) : (
                  <span className={`${ROW} items-center border-l-2 border-rr-race font-semibold text-text-strong`}>{inner}</span>
                )}
              </li>
            );
          }
          const isOpen = open.has(b.id);
          const active = pathname === b.to;
          return (
            <li key={b.id}>
              <div className="flex items-start gap-1">
                <Link
                  to={b.to}
                  aria-current={active ? "page" : undefined}
                  className={`${ROW} min-w-0 flex-1 font-semibold ${active ? ROW_ON : "text-text-strong hover:bg-paper-100"}`}
                >
                  <span className="min-w-0">
                    <span className="sr-only">Module </span>
                    {b.id}: {b.title}
                  </span>
                </Link>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`rail-mod-${b.id}`}
                  onClick={() => toggle(b.id)}
                  className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-btn text-text-muted hover:bg-paper-100 hover:text-text-strong coarse:h-11 coarse:w-11"
                >
                  <span className="sr-only">{isOpen ? "Collapse" : "Expand"} {b.title}</span>
                  <Chevron open={isOpen} />
                </button>
              </div>
              <ul
                id={`rail-mod-${b.id}`}
                hidden={!isOpen}
                aria-label={`${b.title}: lectures, tutorials and labs`}
                className="mb-2 ml-5 mt-0.5 space-y-0.5 border-l border-ink-950/10"
              >
                {b.lectures.map((l) => (
                  <li key={l.key}>
                    <LectureRow l={l} pathname={pathname} />
                    {l.leaves.length > 0 && (
                      <ul aria-label={`Lecture ${l.num ?? ""} tutorials and labs`.replace("  ", " ")} className="ml-[2.375rem] mt-0.5 space-y-0.5 border-l border-ink-950/10">
                        {l.leaves.map((leaf) => (
                          <li key={`${leaf.kind}-${leaf.label}`}>
                            <Leaf leaf={leaf} pathname={pathname} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </div>
  );

  return (
    <nav
      aria-label="Course docs"
      className="lg:sticky lg:top-[calc(var(--spacing-nav)+1.5rem)] lg:max-h-[calc(100svh-var(--spacing-nav)-3rem)] lg:self-start lg:overflow-y-auto lg:pr-2"
    >
      <button
        type="button"
        aria-expanded={menu}
        aria-controls="docs-menu"
        onClick={() => setMenu((o) => !o)}
        className="flex min-h-11 w-full items-center justify-between rounded-btn border border-ink-950/20 px-4 text-small font-semibold text-text-strong lg:hidden"
      >
        Course menu
        <span aria-hidden="true">{menu ? "−" : "+"}</span>
      </button>

      <div id="docs-menu" className={`${menu ? "mt-4 block" : "hidden"} space-y-6 lg:mt-0 lg:block`}>
        {docs.nav.map((g) => (
          <div key={g.group} className="space-y-6">
            <div>
              <p className={EYEBROW}>{g.group}</p>
              <ul className="space-y-0.5">
                {g.items.map((it) => (
                  <li key={it.to}>
                    <Row it={it} pathname={pathname} folder={g.group === "Assignments"} />
                  </li>
                ))}
              </ul>
            </div>
            {g.group === "Overview" && modules}
          </div>
        ))}
      </div>
    </nav>
  );
}
