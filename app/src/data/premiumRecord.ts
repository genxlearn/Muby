import AsyncStorage from '@react-native-async-storage/async-storage';

const PREMIUM_KEY = 'bww.premium.v2.local';
export interface PremiumRecord {
  purchased: boolean;
}

// Launch and StoreKit can race. Serialize all writes and
// publish only the last successful one, including across provider remounts.
let queue = Promise.resolve();
let committed: PremiumRecord | null | undefined;
export function updatePremiumRecord(
  update: (current: PremiumRecord) => PremiumRecord = current => current,
): Promise<PremiumRecord> {
  const operation = queue.then(async () => {
    if (committed === undefined) {
      const raw = await AsyncStorage.getItem(PREMIUM_KEY);
      committed = raw == null ? null : JSON.parse(raw);
    }
    const next = update(committed ?? { purchased: false });
    if (next !== committed) {
      // iOS can return a cached value even after a failed manifest write.
      // A retry must still call setItem before acknowledging the purchase.
      await AsyncStorage.setItem(PREMIUM_KEY, JSON.stringify(next));
      committed = next;
    }
    return next;
  });
  // Let the caller see the failure, but allow the next delivery to retry.
  queue = operation.then(
    () => {},
    () => {},
  );
  return operation;
}
