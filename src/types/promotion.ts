export type Promotion = {
  slug: string;
  title: string;
  subtitle: string;
  offer: string;
  /** Last day the offer is valid, YYYY-MM-DD, inclusive, Bangkok time. */
  validUntil: string;
  /** Banner artwork (desktop), with its size so it shows uncropped. */
  image: string;
  imageSize?: { width: number; height: number };
  /** Optional phone version of the banner. */
  imageMobile?: { url: string; width: number; height: number };
  /** True when `image` is a plain photo with no offer in the artwork — the
      page then sets title + offer over it, as the homepage banner does. */
  textOverImage?: boolean;
  /** Optional small print, e.g. "limited to 20 people". */
  condition?: string;
  /** Linked services (top-level or child slugs), in the editor's order. */
  serviceSlugs: string[];
};
