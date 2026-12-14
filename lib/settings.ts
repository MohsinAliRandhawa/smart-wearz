import { repo } from "@/lib/repo";
import {
  DEFAULT_MARQUEE_LINES,
  MARQUEE_SETTING_KEY,
  MAX_MARQUEE_LINES,
} from "@/lib/marquee-lines";

/**
 * Store-wide settings that MOON can edit from the admin panel.
 * Stored as key/value rows in the StoreSetting table so new settings
 * can be added later without another schema change.
 */

function parseMarqueeLines(value: string | null | undefined): string[] | null {
  if (!value) return null;
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return null;
    const lines = parsed
      .filter((line): line is string => typeof line === "string")
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, MAX_MARQUEE_LINES);
    return lines.length > 0 ? lines : null;
  } catch {
    return null;
  }
}

/**
 * Marquee lines from the database, falling back to the defaults when
 * nothing is saved yet — or when the settings table does not exist yet
 * (for example right after unzipping an update, before `npm run db:push`).
 * The home page must never break because of this setting.
 */
export async function getMarqueeLines(): Promise<string[]> {
  try {
    const value = await repo.getSetting(MARQUEE_SETTING_KEY);
    return parseMarqueeLines(value) ?? [...DEFAULT_MARQUEE_LINES];
  } catch {
    return [...DEFAULT_MARQUEE_LINES];
  }
}
