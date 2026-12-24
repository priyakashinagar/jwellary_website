import { useEffect } from "react";

const SITE = "GAHNA";

function setMeta(attr, key, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

/** Sets title, description, Open Graph tags and optional JSON-LD structured data for the page. */
export function useSeo({ title, description, image, jsonLd, noindex } = {}) {
  const ld = jsonLd ? JSON.stringify(jsonLd) : "";

  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE}` : `${SITE} — Fine Jewellery`;
    document.title = fullTitle;
    setMeta("name", "description", description);
    setMeta("property", "og:title", fullTitle);
    setMeta("property", "og:description", description);
    setMeta("property", "og:image", image);
    setMeta("property", "og:url", window.location.href);
    setMeta("name", "robots", noindex ? "noindex, nofollow" : "index, follow");

    if (!ld) return;
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = ld;
    document.head.appendChild(script);
    return () => script.remove();
  }, [title, description, image, noindex, ld]);
}
