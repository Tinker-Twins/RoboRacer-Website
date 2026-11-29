import { useState } from "react";
import { Link, Navigate, useLocation, useOutletContext, useParams } from "react-router-dom";
import type { DocsSheetLink, DocsTutorial, LearnDocsFile } from "../../lib/data";
import { DocPage, DocHeader, DocSection, Embed, Glance } from "../../components/learn/docs/DocParts";
import LegacyProse from "../../components/learn/docs/LegacyProse";
import {
  ROOT,
  entriesOf,
  entryHref,
  fmtDate,
  isSlides,
  pageOrder,
  resolvePage,
  tutorialLink,
} from "../../components/learn/docs/docsFormat";
import { LINK, isExternal } from "../../components/learn/learnStyles";

/** "https://youtu.be/ID?si=..", "https://www.youtube.com/watch?v=ID&list=..": the embed URL. */
function youtubeEmbed(url: string): string | null {
  const m = /youtu\.be\/([\w-]{6,})|youtube\.com\/watch\?(?:[^#]*&)?v=([\w-]{6,})/.exec(url);
  const id = m?.[1] ?? m?.[2];
  return id ? `https://www.youtube.com/embed/${id}` : null;
}

function slidesEmbed(url: string): string | null {
  const id = /presentation\/d\/([\w-]+)/.exec(url)?.[1];
  return id ? `https://docs.google.com/presentation/d/${id}/embed?start=false&loop=false&delayms=60000` : null;
}

/** The sheet's links for a page: each deck and video as an embed, the rest
 * (repo, PDF, notebook, worksheet, link) listed under them. */
function Materials({ links, title }: { links: DocsSheetLink[]; title: string }) {
  const embeds = links
    .map((l) => ({ l, src: isSlides(l) ? slidesEmbed(l.url) : youtubeEmbed(l.url) }))
    .filter((e): e is { l: DocsSheetLink; src: string } => e.src !== null);
  const rest = links.filter((l) => !embeds.some((e) => e.l === l));
  return (
    <div className="grid gap-8">
      {embeds.map(({ l, src }) => (
        <Embed
          key={l.url}
          src={src}
          title={`${l.label}: ${title}`}
          caption={
            <>
              {l.label} ·{" "}
              <a href={l.url} target="_blank" rel="noopener noreferrer" className={LINK}>
                {isSlides(l) ? "open in Google Slides" : "open on YouTube"}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </>
          }
        />
      ))}
      {rest.length > 0 && (
        <ul className="divide-y divide-ink-950/10 border-y border-ink-950/10">
          {rest.map((l) => (
            <li key={l.url} className="py-3 text-body">
              {l.url.startsWith("/") ? (
                <a href={l.url} className={`${LINK} font-semibold`}>
                  {l.label === "Worksheet" ? "Open the interactive worksheet" : l.label}
                  <span aria-hidden="true"> →</span>
                </a>
              ) : (
                <a href={l.url} target="_blank" rel="noopener noreferrer" className={`${LINK} font-semibold`}>
                  {l.label}
                  <span aria-hidden="true"> ↗</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function EntryList({ docs, cell }: { docs: LearnDocsFile; cell: string }) {
  const entries = entriesOf(cell);
  if (entries.length === 0) return <>None</>;
  return (
    <>
      {entries.map((t) => {
        const href = entryHref(docs, t);
        return (
          <span key={t} className="block">
            {href ? (
              <Link to={href} className={LINK}>
                {t}
              </Link>
            ) : (
              t
            )}
          </span>
        );
      })}
    </>
  );
}

function TutorialList({ docs, items }: { docs: LearnDocsFile; items: DocsTutorial[] }) {
  return (
    <ul className="divide-y divide-ink-950/10 border-y border-ink-950/10">
      {items.map((t) => {
        const l = tutorialLink(docs, t);
        return (
          <li key={t.text} className="py-3 text-body">
            {l?.page ? (
              <Link to={l.to} className={`${LINK} font-semibold`}>
                {t.text}
              </Link>
            ) : l ? (
              <a
                href={l.to}
                {...(isExternal(l.to) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className={`${LINK} font-semibold`}
              >
                {t.text}
                {isExternal(l.to) && <span className="sr-only"> (opens in a new tab)</span>}
              </a>
            ) : (
              <span className="font-semibold text-text-strong">{t.text}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** A lecture, session or tutorial of the schedule: the sheet's slides and
 * video as embeds, the prose the coursekit had for it, and what to do next. */
export default function LearnLecture() {
  const docs = useOutletContext<LearnDocsFile>();
  const { moduleSlug, lectureId } = useParams();
  const { pathname } = useLocation();
  const [hasProse, setHasProse] = useState(false);
  const page = resolvePage(docs, moduleSlug, lectureId);
  if (!page) return <Navigate to={ROOT} replace />;

  const { mod } = page;
  const isTutorial = page.type === "tutorial";
  const links = isTutorial ? page.t.links : page.s.links;
  const title = isTutorial ? page.t.text : page.s.title;
  const date = isTutorial ? page.t.date : page.s.date;
  const legacy = isTutorial ? page.t.legacy : page.s.legacy;
  const lectureNo = !isTutorial ? page.s.lecture : null;
  const first = lectureNo !== null && lectureNo === docs.lecture1.number ? docs.lecture1 : null;

  const order = pageOrder(docs);
  const at = order.findIndex((p) => p.to === pathname);
  const prev = at > 0 ? order[at - 1] : null;
  const next = at >= 0 && at < order.length - 1 ? order[at + 1] : null;

  const kind = isTutorial ? "Tutorial" : lectureNo !== null ? `Lecture ${lectureNo}` : "Session";
  const hasAbout = !!first || (!!legacy && hasProse);
  const hasNext = !isTutorial && (page.s.tutorials.length > 0 || !!page.s.out || !!page.s.due);

  const toc = [
    ...(hasAbout ? [{ id: "lec-about", label: first ? "Overview" : "About" }] : []),
    { id: "lec-watch", label: "Slides and video" },
    ...(hasNext ? [{ id: "lec-next", label: "Tutorials and labs" }] : []),
    ...(first ? [{ id: "lec-more", label: "More resources" }] : []),
  ];

  return (
    <DocPage toc={toc}>
      <DocHeader
        crumbs={[
          { label: "Learn", href: ROOT },
          { label: `Module ${mod.id}`, href: `${ROOT}/${mod.slug}` },
          { label: kind },
        ]}
        title={
          <>
            <span className="mb-3 block font-mono text-small font-medium text-text-muted">
              Module {mod.id} · {kind}
            </span>
            {title}
          </>
        }
      >
        <Glance
          items={
            isTutorial
              ? [
                  { label: "First listed", value: fmtDate(date) },
                  { label: "Module", value: `${mod.id}: ${mod.short}` },
                ]
              : [
                  { label: "Date", value: fmtDate(date) },
                  { label: "Module", value: `${mod.id}: ${mod.short}` },
                  { label: "Assignment out", value: page.s.out ? <EntryList docs={docs} cell={page.s.out} /> : "None" },
                  { label: "Due that day", value: page.s.due ? <EntryList docs={docs} cell={page.s.due} /> : "Nothing" },
                ]
          }
        />
      </DocHeader>

      {first ? (
        <DocSection id="lec-about" title="Overview">
          <div className="rule-card grid gap-10 p-6 pt-7 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <p className="max-w-[62ch] text-lead text-text-body">{first.overview}</p>
            <div>
              <h3 className="border-b border-ink-950/10 pb-3 text-small font-bold uppercase tracking-[0.1em] text-text-muted">
                Topics covered
              </h3>
              <ul className="divide-y divide-ink-950/10">
                {first.topics.map((t) => (
                  <li key={t} className="py-3 text-body text-text-body">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </DocSection>
      ) : (
        legacy && (
          <section
            id="lec-about"
            aria-label="About this page"
            hidden={!hasProse}
            className="border-b border-ink-950/10 py-10 desktop:py-14"
          >
            <LegacyProse docKey={legacy} onLoad={setHasProse} />
          </section>
        )
      )}

      <DocSection id="lec-watch" title="Slides and video">
        <Materials links={links} title={title} />
      </DocSection>

      {hasNext && !isTutorial && (
        <DocSection id="lec-next" title="Tutorials and labs" lead="What this session points to, from the schedule.">
          <div className="grid gap-8 md:grid-cols-2">
            {page.s.tutorials.length > 0 && (
              <div>
                <h3 className="mb-3 text-small font-bold uppercase tracking-[0.1em] text-text-muted">Tutorials</h3>
                <TutorialList docs={docs} items={page.s.tutorials} />
              </div>
            )}
            {(page.s.out || page.s.due) && (
              <div>
                <h3 className="mb-3 text-small font-bold uppercase tracking-[0.1em] text-text-muted">Assignments</h3>
                <ul className="divide-y divide-ink-950/10 border-y border-ink-950/10">
                  {page.s.out && (
                    <li className="py-3 text-body">
                      <span className="mr-3 font-mono text-small text-text-muted">Out</span>
                      <EntryList docs={docs} cell={page.s.out} />
                    </li>
                  )}
                  {page.s.due && (
                    <li className="py-3 text-body">
                      <span className="mr-3 font-mono text-small text-text-muted">Due</span>
                      <EntryList docs={docs} cell={page.s.due} />
                    </li>
                  )}
                </ul>
              </div>
            )}
          </div>
        </DocSection>
      )}

      {first && (
        <DocSection id="lec-more" title="More resources">
          <ul className="divide-y divide-ink-950/10 border-y border-ink-950/10">
            {first.resources.map((r) => (
              <li key={r.href} className="py-3 text-body">
                {isExternal(r.href) ? (
                  <a href={r.href} target="_blank" rel="noopener noreferrer" className={LINK}>
                    {r.label}
                    <span aria-hidden="true"> ↗</span>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : (
                  <Link to={r.href} className={LINK}>
                    {r.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </DocSection>
      )}

      <nav
        aria-label="Previous and next"
        className="flex flex-wrap items-center justify-between gap-4 border-t border-ink-950/10 pt-6 text-body"
      >
        {prev ? (
          <Link to={prev.to} className={LINK}>
            ← {prev.title}
          </Link>
        ) : (
          <Link to={`${ROOT}/${mod.slug}`} className={LINK}>
            ← Module {mod.id} overview
          </Link>
        )}
        {next && (
          <Link to={next.to} className={LINK}>
            {next.title} →
          </Link>
        )}
      </nav>
    </DocPage>
  );
}
