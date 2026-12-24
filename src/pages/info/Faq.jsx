import { Link } from "react-router-dom";
import { Accordion, PageHero } from "@/components/common";
import { useSeo } from "@/hooks";
import { faqs } from "./content";

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.flatMap(([, qs]) => qs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })))
};

export default function Faq() {
  useSeo({ title: "Frequently Asked Questions", description: "Answers about orders, payment, shipping, returns and certification at GAHNA.", jsonLd: faqJsonLd });
  return (
    <>
      <PageHero compact title="Frequently Asked Questions" crumbs={[{ label: "FAQ" }]} />
      <div className="container narrow">
        {faqs.map(([group, qs]) => (
          <section key={group} className="faq-group">
            <h2>{group}</h2>
            <Accordion defaultOpen={-1} items={qs.map(([q, a]) => ({ title: q, content: <p>{a}</p> }))} />
          </section>
        ))}
        <p className="center muted">Still have a question? <Link to="/contact">Talk to our concierge</Link>.</p>
      </div>
    </>
  );
}
