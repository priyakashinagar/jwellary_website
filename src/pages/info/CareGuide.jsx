import { PageHero, Reveal } from "@/components/common";
import { useSeo } from "@/hooks";
import { careGuide, ringSizes } from "./content";

export default function CareGuide() {
  useSeo({ title: "Jewellery Care Guide", description: "How to care for gold, diamond, silver and pearl jewellery, plus a ring size guide." });
  return (
    <>
      <PageHero compact title="Jewellery Care Guide" text="A little care keeps every piece as radiant as the day you received it." crumbs={[{ label: "Jewellery Care" }]} />
      <div className="container">
        <div className="care-grid">
          {careGuide.map(([title, tips], i) => (
            <Reveal key={title} className="care-card" delay={(i % 3) * 0.08}>
              <h2>{title}</h2>
              <ul>{tips.map(t => <li key={t}>{t}</li>)}</ul>
            </Reveal>
          ))}
        </div>

        <section className="size-guide" id="size-guide">
          <h2>Ring Size Guide</h2>
          <p>Wrap a strip of paper around the base of your finger, mark where it overlaps and measure the length in millimetres. Match it to the circumference below — if you’re between sizes, choose the larger one.</p>
          <table className="specs specs--center">
            <thead><tr><th>Indian size</th><th>Inner diameter (mm)</th><th>Circumference (mm)</th></tr></thead>
            <tbody>{ringSizes.map(([s, d, c]) => <tr key={s}><td>{s}</td><td>{d}</td><td>{c}</td></tr>)}</tbody>
          </table>
        </section>
      </div>
    </>
  );
}
