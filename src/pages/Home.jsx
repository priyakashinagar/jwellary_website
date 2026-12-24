import { useMemo } from "react";
import {
  BrandStory, CategoryTiles, CollectionFeatures, HeroSlider, InstagramGallery, Newsletter, OfferBanner, Promises, ReviewsSlider
} from "@/components/home";
import { ProductRail } from "@/components/product";
import { useSettings } from "@/context";
import { useAsync, useSeo } from "@/hooks";
import { catalogService } from "@/services";
import { recentlyViewed } from "@/utils/recentlyViewed";

function Rail({ title, eyebrow, load, viewAll, dark }) {
  const { data, loading, error, reload } = useAsync(load, [], { initial: [] });
  return <ProductRail title={title} eyebrow={eyebrow} items={data} loading={loading} error={error} onRetry={reload} viewAll={viewAll} dark={dark} />;
}

function RecentlyViewed({ title }) {
  const slugs = useMemo(() => recentlyViewed.get(), []);
  const { data, loading } = useAsync(
    async () => {
      const items = await catalogService.byIds(slugs);
      return slugs.map(s => items.find(p => p.slug === s)).filter(Boolean);
    },
    [],
    { initial: [], enabled: slugs.length > 0 }
  );
  if (!slugs.length) return null;
  return <ProductRail title={title} eyebrow="Picked up where you left off" items={data} loading={loading} />;
}

// Section key (from admin settings) → component
const SECTIONS = {
  hero: () => <HeroSlider />,
  promises: () => <Promises />,
  categories: ({ title, types, loaded }) => (
    <CategoryTiles eyebrow="Curated for you" title={title} text="Each piece is shaped by hand in our atelier — gold, gemstone and heritage, in perfect harmony." categories={types} loading={!loaded} />
  ),
  newArrivals: ({ title }) => <Rail eyebrow="Just In" title={title} load={() => catalogService.newArrivals(12)} viewAll="/shop?sort=newest" />,
  collections: () => <CollectionFeatures />,
  bestSellers: ({ title }) => <Rail eyebrow="Most Loved" title={title} load={() => catalogService.bestSellers(12)} viewAll="/shop?sort=bestselling" dark />,
  occasions: ({ title, occasions, loaded }) => (
    <CategoryTiles variant="occasion" eyebrow="For every moment" title={title} categories={occasions} loading={!loaded} />
  ),
  trending: ({ title }) => <Rail eyebrow="Everyone's Wearing" title={title} load={() => catalogService.trending(12)} viewAll="/shop?sort=popularity" />,
  offer: () => <OfferBanner />,
  recentlyViewed: ({ title }) => <RecentlyViewed title={title} />,
  brandStory: () => <BrandStory />,
  reviews: ({ title }) => <ReviewsSlider title={title} />,
  instagram: ({ title }) => <InstagramGallery title={title} />,
  newsletter: () => <Newsletter />
};

const DEFAULT_ORDER = Object.keys(SECTIONS).map(key => ({ key, enabled: true }));

export default function Home() {
  const { settings, types, occasions, loaded } = useSettings();
  useSeo({
    description: "GAHNA — handcrafted fine jewellery. Shop BIS hallmarked gold, IGI certified diamonds, bridal sets, rings, earrings and more."
  });

  const sections = settings.homeSections?.length ? settings.homeSections : DEFAULT_ORDER;
  return (
    <>
      {sections.filter(s => s.enabled && SECTIONS[s.key]).map(s => {
        const Section = SECTIONS[s.key];
        return <Section key={s.key} title={s.title} types={types} occasions={occasions} loaded={loaded} />;
      })}
    </>
  );
}
