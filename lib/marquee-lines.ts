/**
 * Shared marquee (scrolling headline) constants.
 * Kept free of database imports so client components can use them too.
 */

export const MARQUEE_SETTING_KEY = "marqueeLines";

/** The scrolling headline lines shown on the home page by default. */
export const DEFAULT_MARQUEE_LINES = [
  "HEAVYWEIGHT FLEECE",
  "FREE SHIPPING OVER Rs. 8,000",
  "CASH ON DELIVERY",
  "7-DAY SIZE EXCHANGE",
];

export const MAX_MARQUEE_LINES = 12;
export const MAX_MARQUEE_LINE_LENGTH = 80;
