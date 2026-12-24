import { useCallback, useEffect, useState } from "react";
import { ChevronIcon, CloseIcon, SafeImg, ZoomIcon } from "@/components/common";
import { useLockBodyScroll } from "@/hooks";
import { imgUrl } from "@/utils/format";

/** Product images: thumbnails, hover zoom (desktop) and a full-screen lightbox. */
export function ImageGallery({ images = [], name }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(null); // { x, y } in % while hovering
  const [lightbox, setLightbox] = useState(false);
  const pics = images.length ? images : [{ url: "", alt: name }];
  const current = pics[index] || pics[0];

  useLockBodyScroll(lightbox);
  useEffect(() => setIndex(0), [images]);

  const go = useCallback(d => setIndex(i => (i + d + pics.length) % pics.length), [pics.length]);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = e => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [lightbox, go]);

  const onMove = e => {
    const r = e.currentTarget.getBoundingClientRect();
    setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };

  return (
    <div className="gallery-pdp">
      <div className="gallery-pdp__thumbs" role="tablist" aria-label="Product images">
        {pics.map((img, i) => (
          <button key={i} role="tab" aria-selected={i === index} className={i === index ? "is-active" : ""} onClick={() => setIndex(i)}>
            <SafeImg src={img.url} w={160} alt={img.alt || `${name} view ${i + 1}`} />
          </button>
        ))}
      </div>

      <div
        className={`gallery-pdp__main${zoom ? " is-zooming" : ""}`}
        onMouseMove={current.url ? onMove : undefined}
        onMouseLeave={() => setZoom(null)}
        onClick={() => current.url && setLightbox(true)}
      >
        <SafeImg src={current.url} w={1000} alt={current.alt || name} eager />
        {zoom && current.url && (
          <div
            className="gallery-pdp__lens"
            style={{ backgroundImage: `url(${imgUrl(current.url, 1800)})`, backgroundPosition: `${zoom.x}% ${zoom.y}%` }}
            aria-hidden="true"
          />
        )}
        {current.url && <span className="gallery-pdp__hint"><ZoomIcon size={16} /> Hover to zoom · click to expand</span>}
        {pics.length > 1 && (
          <>
            <button className="gallery-pdp__nav gallery-pdp__nav--prev" onClick={e => { e.stopPropagation(); go(-1); }} aria-label="Previous image"><ChevronIcon dir="left" /></button>
            <button className="gallery-pdp__nav gallery-pdp__nav--next" onClick={e => { e.stopPropagation(); go(1); }} aria-label="Next image"><ChevronIcon /></button>
          </>
        )}
      </div>

      {lightbox && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={`${name} images`} onClick={() => setLightbox(false)}>
          <button className="lightbox__close" aria-label="Close"><CloseIcon /></button>
          <img src={imgUrl(current.url, 1800)} alt={current.alt || name} onClick={e => e.stopPropagation()} />
          {pics.length > 1 && (
            <>
              <button className="lightbox__nav lightbox__nav--prev" onClick={e => { e.stopPropagation(); go(-1); }} aria-label="Previous image"><ChevronIcon dir="left" /></button>
              <button className="lightbox__nav lightbox__nav--next" onClick={e => { e.stopPropagation(); go(1); }} aria-label="Next image"><ChevronIcon /></button>
              <span className="lightbox__count">{index + 1} / {pics.length}</span>
            </>
          )}
        </div>
      )}
    </div>
  );
}
