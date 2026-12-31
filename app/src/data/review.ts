/* When the App Store's own rating box may be asked for. Pure, for
   scripts/test-content.cjs. */

export interface Reviewed {
  /** The first time this app was opened, as far as it knows. */
  first?: number;
  /** The version that has asked. Each one asks once. */
  asked?: string;
}

export const mayAsk = ({ first, asked }: Reviewed, version: string, now = Date.now()) =>
  first != null && now - first >= 7 * 86400000 && asked !== version;
