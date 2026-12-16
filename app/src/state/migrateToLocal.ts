/* ============================================================
   ONE-TIME MIGRATION: phone accounts → the one profile on this phone.

   Muby used to put a phone-number login in front of everything and
   namespace every stored key by that number. The login is gone, so the
   app now reads the 'local' namespace. A mother who already used a
   TestFlight build has all of her entries filed under '+84…', and
   without this she would open the new build to an empty diary.

   Copies, never moves: the old keys stay where they are. If this ever
   migrates the wrong account, nothing has been destroyed.
   ============================================================ */
import AsyncStorage from '@react-native-async-storage/async-storage';

const DONE_KEY = 'bww.migrated.local.v1';
const SESSION_KEY = 'bww.session.v1';
const USERS_KEY = 'bww.users.v2';

/** Every key family that used to be suffixed with the account's phone. */
const FAMILIES = [
  'bww.logs.v1',
  'bww.measures.v1',
  'bww.baby.v1',
  'bww.premium.v2',
  'bww.timer.v1',
  'bww.milestones.v1',
];

/** The account whose data should become this phone's data, or null. */
async function previousAccount(): Promise<string | null> {
  try {
    const raw = await AsyncStorage.getItem(SESSION_KEY);
    if (raw) {
      const phone = (JSON.parse(raw) as { phone?: string })?.phone;
      if (typeof phone === 'string' && phone) return phone;
    }
  } catch {}
  /* Signed out, but her entries are still here. One account on the
     device is unambiguous; several is a guess, so leave those alone. */
  try {
    const raw = await AsyncStorage.getItem(USERS_KEY);
    if (!raw) return null;
    const users = JSON.parse(raw) as Record<string, { createdAt?: number }>;
    const phones = Object.keys(users ?? {});
    return phones.length === 1 ? phones[0] : null;
  } catch {}
  return null;
}

/** Resolves once the local namespace is the one to read. Safe to call twice. */
export async function migrateToLocal(): Promise<void> {
  try {
    if (await AsyncStorage.getItem(DONE_KEY)) return;
  } catch {
    /* Storage is unreadable. Marking it done would be a lie, and
       copying blind could overwrite; leave both alone and let the
       contexts surface their own read errors. */
    return;
  }

  const phone = await previousAccount();
  if (phone) {
    const pairs: [string, string][] = [];
    for (const family of FAMILIES) {
      const from = `${family}.${phone}`;
      const to = `${family}.local`;
      try {
        /* Anything already in the local namespace was written by this
           build and is newer. Never clobber it. */
        if (await AsyncStorage.getItem(to)) continue;
        const value = await AsyncStorage.getItem(from);
        if (value != null) pairs.push([to, value]);
      } catch {}
    }
    /* Face ID was stored per account and now belongs to the phone. */
    try {
      if ((await AsyncStorage.getItem(`bww.faceid.v1.${phone}`)) === '1') {
        pairs.push(['bww.faceid.v1', '1']);
      }
    } catch {}

    if (pairs.length) {
      try {
        await AsyncStorage.multiSet(pairs);
      } catch {
        return; // try again next launch rather than record a half-copy
      }
    }
  }

  try {
    await AsyncStorage.setItem(DONE_KEY, '1');
  } catch {}
}
