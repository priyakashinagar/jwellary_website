import { storage } from "./storage";

const KEY = "gahna-recent";
const MAX = 12;

/** Slugs of products the shopper opened, newest first (kept in this browser only). */
export const recentlyViewed = {
  get: () => storage.get(KEY, []),
  add(slug) {
    storage.set(KEY, [slug, ...recentlyViewed.get().filter(s => s !== slug)].slice(0, MAX));
  }
};
