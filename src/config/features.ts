/**
 * SWITCHES: turn whole parts of the site on or off without deleting any code.
 * Change a value, save, and the site updates everywhere (menus, links, pages).
 * After changing `dietPlans`, restart the site: it also controls redirects in next.config.ts.
 */
type Features = {
  /** "v2" = the current Home page. "v1" = the original one (always viewable at /design/home-v1). */
  homeVersion: "v1" | "v2";
  /** "v2" = the current header. "v1" = the first one, with the strip on top. */
  headerVersion: "v1" | "v2";
  /**
   * Selling ready-made diet plans. false = hidden from menus, cart, footer and
   * copy, and /diet-plans sends visitors to the consultation instead.
   * The pages and plans are all still in the code; set to true to bring them back.
   */
  dietPlans: boolean;
};

export const features: Features = {
  homeVersion: "v2",
  headerVersion: "v2",
  dietPlans: false,
};
