import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronIcon, SafeImg, Skeleton } from "@/components/common";
import { useAsync } from "@/hooks";
import { contentService } from "@/services";

const SLIDE_MS = 6000;

/** Floating gold specks drawn over the velvet. */
function GoldDust() {
  const ref = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    let w, h, specks, raf, visible = true;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.offsetWidth;
      h = canvas.offsetHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      specks = Array.from({ length: Math.round(w / 18) }, () => ({
        x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.6 + 0.3,
        vy: -(Math.random() * 0.25 + 0.05), vx: (Math.random() - 0.5) * 0.15, tw: Math.random() * Math.PI * 2
      }));
    };
    const tick = () => {
      if (visible) {
        ctx.clearRect(0, 0, w, h);
        ctx.shadowColor = "rgba(232, 207, 154, .8)";
        ctx.shadowBlur = 6;
        for (const s of specks) {
          s.x += s.vx; s.y += s.vy; s.tw += 0.03;
          if (s.y < -5) { s.y = h + 5; s.x = Math.random() * w; }
          ctx.beginPath();
          ctx.fillStyle = `rgba(232, 207, 154, ${0.35 + Math.sin(s.tw) * 0.35})`;
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      raf = requestAnimationFrame(tick);
    };

    resize();
    tick();
    window.addEventListener("resize", resize);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(canvas);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); io.disconnect(); };
  }, []);

  return <canvas className="hero__dust" ref={ref} aria-hidden="true" />;
}

export function HeroSlider() {
  const { data: slides, loading } = useAsync(() => contentService.banners("hero"), [], { initial: [] });
  const [index, setIndex] = useState(0);
  const [cycle, setCycle] = useState(0); // restarts the progress animation on the active dot

  const go = useCallback(n => {
    setIndex(i => (slides.length ? (((typeof n === "function" ? n(i) : n) % slides.length) + slides.length) % slides.length : 0));
    setCycle(c => c + 1);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length < 2) return;
    const t = setTimeout(() => go(i => i + 1), SLIDE_MS);
    return () => clearTimeout(t);
  }, [index, cycle, slides.length, go]);

  return (
    <section className="hero velvet" aria-roledescription="carousel" aria-label="Featured collections">
      <GoldDust />
      <div className="hero__slides">
        {loading && (
          <div className="slide is-active">
            <div className="slide__copy"><Skeleton w="40%" h={12} /><Skeleton w="80%" h={70} /><Skeleton w="60%" h={16} /></div>
            <div className="slide__media"><div className="arch"><Skeleton h="100%" r={0} /></div></div>
          </div>
        )}
        {!loading && !slides.length && (
          // Fallback when banners can't be loaded (or none are active) — never an empty hero
          <div className="slide is-active">
            <div className="slide__copy">
              <span className="eyebrow">Fine Jewellery</span>
              <h1>The House of<br /><em>GAHNA</em></h1>
              <p>Handcrafted gold, diamond and bridal jewellery — BIS hallmarked and made to be treasured.</p>
              <div className="btn-row">
                <Link className="btn btn--gold" to="/shop">Explore the Collection</Link>
                <Link className="btn btn--ghost" to="/contact">Book Appointment</Link>
              </div>
            </div>
          </div>
        )}
        {slides.map((s, i) => (
          <div key={s._id} className={`slide${i === index ? " is-active" : ""}`} aria-hidden={i !== index}>
            <div className="slide__copy">
              {s.eyebrow && <span className="eyebrow">{s.eyebrow}</span>}
              {i === 0 ? <h1>{s.heading}<br /><em>{s.headingAccent}</em></h1> : <h2 className="h1">{s.heading}<br /><em>{s.headingAccent}</em></h2>}
              {s.description && <p>{s.description}</p>}
              {s.buttonText && (
                <div className="btn-row">
                  <Link className="btn btn--gold" to={s.buttonLink || "/shop"} tabIndex={i === index ? 0 : -1}>{s.buttonText}</Link>
                  <Link className="btn btn--ghost" to="/shop" tabIndex={i === index ? 0 : -1}>View All</Link>
                </div>
              )}
            </div>
            <div className="slide__media">
              <picture className="arch">
                {s.mobileImage && <source media="(max-width: 700px)" srcSet={s.mobileImage} />}
                <SafeImg src={s.desktopImage} w={1000} alt={`${s.heading} ${s.headingAccent || ""}`.trim()} eager={i === 0} />
              </picture>
            </div>
          </div>
        ))}
      </div>

      {slides.length > 1 && (
        <div className="hero__controls">
          <button className="hero__arrow" aria-label="Previous slide" onClick={() => go(i => i - 1)}><ChevronIcon dir="left" /></button>
          <div className="hero__dots">
            {slides.map((s, i) => (
              <button key={`${s._id}-${i === index ? cycle : "idle"}`} className={i === index ? "is-active" : ""} aria-label={`Slide ${i + 1}`} onClick={() => go(i)} />
            ))}
          </div>
          <button className="hero__arrow" aria-label="Next slide" onClick={() => go(i => i + 1)}><ChevronIcon /></button>
        </div>
      )}
    </section>
  );
}
