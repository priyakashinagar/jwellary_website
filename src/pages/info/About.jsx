import { Link } from "react-router-dom";
import { BrandStory } from "@/components/home";
import { DiamondIcon, ExchangeIcon, PageHero, Reveal, SafeImg, ShieldIcon } from "@/components/common";
import { useSettings } from "@/context";
import { useSeo } from "@/hooks";

const VALUES = [
  [ShieldIcon, "Certified purity", "Every gold piece is BIS hallmarked with a unique HUID, and every diamond is independently certified."],
  [DiamondIcon, "Ethically sourced", "We work only with conflict-free diamond suppliers and recycled or responsibly mined gold."],
  [ExchangeIcon, "Made to last", "Lifetime exchange and free cleaning — your GAHNA piece is meant to be passed down."]
];

export default function About() {
  const { occasions } = useSettings();
  useSeo({ title: "About Us", description: "GAHNA — a house of fine jewellery from Jaipur, handcrafted by master karigars since 1998." });
  const feature = occasions.find(o => o.matchValue === "bridal");

  return (
    <>
      <PageHero title="The House of GAHNA" eyebrow="Since 1998" text="Three generations of karigars. One promise — jewellery worthy of your most precious moments." crumbs={[{ label: "About Us" }]} />

      <section className="about-intro container">
        <Reveal className="about-intro__copy">
          <span className="eyebrow">Our Craft</span>
          <h2>Where heritage meets <em>modern grace</em></h2>
          <p>
            GAHNA — the Hindi word for jewellery — began as a small atelier on MI Road, Jaipur. Today our karigars still sketch
            every design by hand, cast it in certified metal, and set each stone under the same north-facing light our founders used.
          </p>
          <p>
            From temple kundan for the bride to everyday diamonds for the boardroom, each piece carries a little of that workshop:
            patience, precision and pride.
          </p>
          <Link to="/shop" className="btn btn--dark">Explore the Collection</Link>
        </Reveal>
        {feature?.image && (
          <Reveal className="about-intro__img"><SafeImg src={feature.image} w={900} alt="Handcrafted GAHNA bridal jewellery" /></Reveal>
        )}
      </section>

      <BrandStory />

      <section className="section">
        <div className="values">
          {VALUES.map(([Icon, title, text], i) => (
            <Reveal key={title} className="value" delay={i * 0.1}>
              <Icon size={34} />
              <h3>{title}</h3>
              <p>{text}</p>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
