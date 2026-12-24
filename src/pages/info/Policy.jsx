import { Link } from "react-router-dom";
import { PageHero } from "@/components/common";
import { useSettings } from "@/context";
import { useSeo } from "@/hooks";
import { policies } from "./content";

/** Privacy / Terms / Shipping / Returns — same layout, different copy. */
export default function Policy({ page }) {
  const { settings } = useSettings();
  const p = policies[page];
  useSeo({ title: p.title, description: p.intro });
  const sections = p.sections(settings);

  return (
    <>
      <PageHero compact title={p.title} text={p.intro} crumbs={[{ label: p.title }]} />
      <div className="container prose-wrap">
        <nav className="prose-toc" aria-label="On this page">
          {sections.map(([h], i) => <a key={h} href={`#s${i}`}>{h}</a>)}
        </nav>
        <article className="prose">
          {sections.map(([h, body], i) => (
            <section key={h} id={`s${i}`}>
              <h2>{h}</h2>
              <p>{body}</p>
            </section>
          ))}
          <p className="muted">Questions? <Link to="/contact">Contact us</Link>{settings.contact?.email && <> or write to <a href={`mailto:${settings.contact.email}`}>{settings.contact.email}</a></>}.</p>
        </article>
      </div>
    </>
  );
}
