import type { DocsNavItem, DocsSession, DocsSheetLink, DocsTutorial, LearnDocsFile } from "../../../lib/data";

/** The preview of the rebuilt course docs lives under this path; /learn is
 * still the framed Sphinx docs until the rebuild is approved. */
export const ROOT = "/learn-new";

const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);

/** "Wed, Aug 26". The weekday is computed from the date: the sheet's own
 * day letters are ambiguous (T for both Tuesday and Thursday). */
export const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }).format(utc(iso));

/** "Aug 26". */
export const fmtDay = (iso: string) =>
  new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(utc(iso));

/** "Wed". */
export const fmtWeekday = (iso: string) =>
  new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" }).format(utc(iso));

export const sessionsOf = (docs: LearnDocsFile, moduleId: string) => docs.schedule.filter((s) => s.module === moduleId);

export const numberedLectures = (sessions: DocsSession[]) => sessions.filter((s) => s.lecture !== null);

/** A comma-separated schedule cell ("Lab 4, Lab 5") as separate entries. */
export const entriesOf = (cell: string) => cell.split(/,\s*/).filter(Boolean);

export type DocsLab = { number: number; title: string; optional: boolean; out: string; due: string | null };

/** Labs a module hands out, read from the "Assignments out" column; the due
 * date is the first later session whose "Assignments due" names the lab. */
export function labsOf(docs: LearnDocsFile, sessions: DocsSession[]): DocsLab[] {
  const labs: DocsLab[] = [];
  for (const s of sessions) {
    for (const e of entriesOf(s.out)) {
      const m = /^(Optional )?Lab (\d+): (.+)$/.exec(e);
      if (!m) continue;
      const n = Number(m[2]);
      const dueRow = docs.schedule.find((d) => d.date > s.date && new RegExp(`\\bLab ${n}\\b`).test(d.due));
      labs.push({ number: n, title: m[3], optional: !!m[1], out: s.date, due: dueRow ? dueRow.date : null });
    }
  }
  return labs;
}

/** Every page in reading order, for Previous / Next on the exported pages.
 * External entries are left out. */
export function flatNav(docs: LearnDocsFile): DocsNavItem[] {
  const out: DocsNavItem[] = [];
  const add = (it: DocsNavItem) => {
    if (it.to.startsWith(ROOT)) out.push(it);
    // Hash links (the grading page's own sections) are not pages.
    it.children?.filter((c) => !c.to.includes("#")).forEach(add);
  };
  docs.nav.forEach((g) => g.items.forEach(add));
  return out.filter((it, i) => out.findIndex((o) => o.to === it.to) === i);
}

/** The module letter a path belongs to, if any: /learn-new/<module-slug>/... */
export function moduleOfPath(pathname: string, docs: LearnDocsFile): string | null {
  const first = pathname.startsWith(`${ROOT}/`) ? pathname.slice(ROOT.length + 1).split("/")[0] : "";
  return docs.outline.find((m) => m.slug === first)?.id ?? null;
}

export const labHref = (n: number) => `${ROOT}/doc/assignments/labs/lab${n}`;

/** The lab named at the start of a schedule entry, if any. */
export const labOf = (docs: LearnDocsFile, text: string) => {
  const m = /^(?:Optional )?Lab (\d+)\b/.exec(text);
  return m ? (docs.labs.find((l) => l.number === Number(m[1])) ?? null) : null;
};

/** The page a schedule entry (a lab, race or the project) points to, or null
 * where the docs have no page for it. Labs go by the sheet's numbering. */
export function entryHref(docs: LearnDocsFile, text: string): string | null {
  const page = (key: string | null) => (key && docs.pages[key] ? `${ROOT}/doc/${key}` : null);
  const lab = labOf(docs, text);
  if (lab) return labHref(lab.number);
  const race = /^Race (\d)\b/.exec(text);
  if (race) return page(`assignments/races/race${race[1]}`);
  if (/^Final Race/.test(text)) return page("assignments/races/race3");
  if (/^Final Project\b/.test(text)) return page("assignments/final_project");
  return null;
}
/* ------------------------------------------------------------------ course
 * The course as the schedule sheet lays it out. Everything below is derived
 * from docs.schedule, so editing the sheet's rows edits the side panel, the
 * syllabus, the module pages and the lecture pages together. */

export const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const isSlides = (l: DocsSheetLink) => /docs\.google\.com\/presentation\/d\//.test(l.url);

/** A session gets its own page when the sheet links something for it. */
export const hasPage = (s: DocsSession) => s.links.length > 0;

export const sessionId = (s: DocsSession) => (s.lecture !== null ? `lecture-${s.lecture}` : slug(s.title));

const moduleSlug = (docs: LearnDocsFile, id: string) => docs.outline.find((m) => m.id === id)?.slug ?? "";

export const sessionHref = (docs: LearnDocsFile, s: DocsSession): string | null =>
  hasPage(s) ? `${ROOT}/${moduleSlug(docs, s.module)}/${sessionId(s)}` : null;

/** "Race 1: ..." and "Final Race ..." as race numbers 1 to 3. */
export function raceNumber(s: DocsSession): number | null {
  const m = /^Race (\d)\b/.exec(s.title);
  if (m) return Number(m[1]);
  return /^Final Race/.test(s.title) ? 3 : null;
}

export const raceTitle = (s: DocsSession) => (s.title.startsWith("Race") ? s.title : `Race ${raceNumber(s)}: ${s.title}`);

export type CourseTutorial = {
  id: string;
  text: string;
  links: DocsSheetLink[];
  legacy?: string;
  module: string;
  date: string;
};

/** A "T<n>: ..." tutorial with slides gets a page, in the module that first lists it. */
export function tutorialsOf(docs: LearnDocsFile): CourseTutorial[] {
  const out = new Map<string, CourseTutorial>();
  for (const s of docs.schedule) {
    for (const t of s.tutorials) {
      const id = slug(t.text);
      if (/^T\d+:/.test(t.text) && t.links.some(isSlides) && !out.has(id)) {
        out.set(id, { id, text: t.text, links: t.links, legacy: t.legacy, module: s.module, date: s.date });
      }
    }
  }
  return [...out.values()];
}

/** Where a tutorial entry goes: its own page, else its first link, else nowhere. */
export function tutorialLink(docs: LearnDocsFile, t: DocsTutorial): { to: string; page: boolean } | null {
  const own = tutorialsOf(docs).find((c) => c.id === slug(t.text));
  if (own) return { to: `${ROOT}/${moduleSlug(docs, own.module)}/${own.id}`, page: true };
  return t.links[0] ? { to: t.links[0].url, page: false } : null;
}

export type RailLeaf = { kind: "tutorial" | "lab"; label: string; to: string | null; page: boolean };
export type RailLecture = { key: string; num: number | null; title: string; to: string | null; leaves: RailLeaf[] };
export type CourseBlock =
  | { type: "module"; id: string; slug: string; title: string; to: string; lectures: RailLecture[] }
  | { type: "race"; n: number; title: string; to: string | null; date: string };

/** Modules in order, each followed by the races that fall in it. A lecture
 * lists the tutorials and labs that follow it in the schedule, each once. */
export function courseBlocks(docs: LearnDocsFile): CourseBlock[] {
  const blocks: CourseBlock[] = [];
  for (const m of docs.outline) {
    const lectures: RailLecture[] = [];
    const races: CourseBlock[] = [];
    const seen = new Set<string>();
    let cur: RailLecture | null = null;
    for (const s of sessionsOf(docs, m.id)) {
      const rn = raceNumber(s);
      if (s.kind === "race" && rn !== null) {
        races.push({ type: "race", n: rn, title: raceTitle(s), to: entryHref(docs, s.title), date: s.date });
        continue;
      }
      if (s.lecture !== null || hasPage(s)) {
        cur = { key: sessionId(s), num: s.lecture, title: s.title, to: sessionHref(docs, s), leaves: [] };
        lectures.push(cur);
      }
      if (!cur) continue;
      for (const t of s.tutorials) {
        const id = `t:${slug(t.text)}`;
        if (seen.has(id) || !/^T\d+:/.test(t.text)) continue;
        seen.add(id);
        const l = tutorialLink(docs, t);
        cur.leaves.push({ kind: "tutorial", label: t.text, to: l?.to ?? null, page: !!l?.page });
      }
      for (const e of entriesOf(s.out)) {
        if (!/^(?:Optional )?Lab \d+|^Final Project$/.test(e) || seen.has(`l:${e}`)) continue;
        seen.add(`l:${e}`);
        cur.leaves.push({ kind: "lab", label: e, to: entryHref(docs, e), page: true });
      }
    }
    // Tutorials first, then the labs that follow them.
    for (const l of lectures) l.leaves.sort((a, b) => (a.kind === b.kind ? 0 : a.kind === "tutorial" ? -1 : 1));
    blocks.push({ type: "module", id: m.id, slug: m.slug, title: m.title, to: `${ROOT}/${m.slug}`, lectures });
    blocks.push(...races);
  }
  return blocks;
}

/** Lecture and tutorial pages in course order, for Previous / Next. */
export function pageOrder(docs: LearnDocsFile): { to: string; title: string }[] {
  const out: { to: string; title: string }[] = [];
  for (const b of courseBlocks(docs)) {
    if (b.type !== "module") continue;
    for (const l of b.lectures) {
      if (l.to) out.push({ to: l.to, title: l.num !== null ? `Lecture ${l.num}: ${l.title}` : l.title });
      for (const leaf of l.leaves) {
        if (leaf.kind === "tutorial" && leaf.page && leaf.to) out.push({ to: leaf.to, title: leaf.label });
      }
    }
  }
  return out.filter((p, i) => out.findIndex((o) => o.to === p.to) === i);
}

type OutlineModule = LearnDocsFile["outline"][number];
export type ResolvedPage =
  | { type: "session"; mod: OutlineModule; s: DocsSession }
  | { type: "tutorial"; mod: OutlineModule; t: CourseTutorial };

export function resolvePage(docs: LearnDocsFile, modSlug: string | undefined, id: string | undefined): ResolvedPage | null {
  const mod = docs.outline.find((m) => m.slug === modSlug);
  if (!mod || !id) return null;
  const s = sessionsOf(docs, mod.id).find((x) => hasPage(x) && sessionId(x) === id);
  if (s) return { type: "session", mod, s };
  const t = tutorialsOf(docs).find((x) => x.module === mod.id && x.id === id);
  return t ? { type: "tutorial", mod, t } : null;
}

/** Where an old coursekit page now lives, so its old links keep working. */
export function legacyTarget(docs: LearnDocsFile, key: string): string | null {
  const s = docs.schedule.find((x) => x.legacy === key && hasPage(x));
  if (s) return sessionHref(docs, s);
  const t = tutorialsOf(docs).find((x) => x.legacy === key);
  return t ? `${ROOT}/${moduleSlug(docs, t.module)}/${t.id}` : null;
}
