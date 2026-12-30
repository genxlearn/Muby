import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { ReminderChoice, reminderChoice, remindersBlocked, setReminders } from '../data/notifications';
import { useBaby } from './BabyContext';

/* The page underneath keeps its own copy of this hook, and has to hear what
   was changed on the one above it. */
const readers = new Set<() => void>();

/** The reminders. `on` is null while the stored choice is being read;
 *  `blocked` when only the phone's own settings can let them through. */
export function useReminders() {
  const { baby } = useBaby();
  const [on, setOn] = useState<ReminderChoice | null>(null);
  const [blocked, setBlocked] = useState(false);
  const [busy, setBusy] = useState(false);
  const read = useCallback(async () => {
    const next = await Promise.all([reminderChoice(), remindersBlocked()]);
    setOn(next[0]);
    setBlocked(next[1]);
  }, []);
  useEffect(() => {
    const again = () => void read();
    again();
    readers.add(again);
    /* She may have been to the phone's settings and back. */
    const sub = AppState.addEventListener('change', s => s === 'active' && again());
    return () => {
      readers.delete(again);
      sub.remove();
    };
  }, [read]);
  const change = async (next: ReminderChoice) => {
    if (busy) return false;
    setBusy(true);
    const ok = await setReminders(next, baby);
    setBusy(false);
    readers.forEach(again => again());
    return ok;
  };
  return { on, blocked, busy, change };
}
