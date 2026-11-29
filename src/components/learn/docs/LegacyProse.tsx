import { useEffect, useState, type MouseEvent } from "react";
import { useNavigate } from "react-router-dom";
import { loadDocsPage } from "../../../lib/data";

/** Blocks the schedule now supplies itself (and from the sheet, so they are
 * current): slides, video, and the tutorial and lab each lecture pointed to. */
const SUPERSEDED = new Set(["slides", "video", "associated-tutorial", "associated-assignment"]);

/**
 * The prose of an exported coursekit page (overview, topics, extra reading)
 * with the slide and video embeds taken out. The embeds come from the
 * schedule sheet instead, so a lecture page never shows an old deck. The HTML
 * is the repo's own export (docs/learn/tools), not user input.
 */
export default function LegacyProse({
  docKey,
  onLoad,
}: {
  docKey: string;
  onLoad?: (hasContent: boolean) => void;
}) {
  const navigate = useNavigate();
  const [html, setHtml] = useState<{ key: string; body: string } | null>(null);

  useEffect(() => {
    let live = true;
    loadDocsPage(docKey)
      .then((raw) => {
        if (!live) return;
        const doc = new DOMParser().parseFromString(`<div id="r">${raw}</div>`, "text/html");
        doc.querySelectorAll(".doc-block").forEach((b) => {
          if (SUPERSEDED.has(b.querySelector("h2")?.id ?? "") || b.querySelector("iframe")) b.remove();
        });
        doc.querySelectorAll("span[id^='doc-']").forEach((n) => n.remove());
        const body = doc.getElementById("r")?.innerHTML.trim() ?? "";
        setHtml({ key: docKey, body });
        onLoad?.(body.length > 0);
      })
      .catch(() => {
        if (live) setHtml({ key: docKey, body: "" });
        onLoad?.(false);
      });
    return () => {
      live = false;
    };
  }, [docKey, onLoad]);

  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const a = (e.target as HTMLElement).closest("a");
    const href = a?.getAttribute("href");
    if (!a || !href || a.target === "_blank" || !href.startsWith("/learn-new")) return;
    e.preventDefault();
    navigate(href);
  };

  if (!html || html.key !== docKey || !html.body) return null;
  return <div className="doc-prose" onClick={onClick} dangerouslySetInnerHTML={{ __html: html.body }} />;
}
