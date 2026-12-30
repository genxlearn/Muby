/* When the line that offers the reminders is up. Pure, for
   scripts/test-content.cjs. */
const DAY = 86400000;

/** What is remembered about the offer. */
export interface Invited {
  /** The first time she saw it. */
  first?: number;
  /** The Leap it came back for. It does so once. */
  again?: number;
  /** The day she took it up. */
  on?: string;
}

export function invites(seen: Invited, leap: number, daysToLeap: number, now = Date.now()): boolean {
  if (seen.on) return false;
  /* The day after the last start there is no later Leap to promise. */
  if (leap === 10 && daysToLeap <= 3) return false;
  if (seen.first == null || now - seen.first < 3 * DAY) return true;
  return daysToLeap <= 7 && (seen.again == null || seen.again === leap);
}
