/* "Đổi bên": when a side has had the minutes she chose. With the app open the
   bar says so and the phone buzzes once; with it closed a notification does.
   The clock itself never stops for it. */
import { useEffect } from 'react';
import { AppState, Vibration } from 'react-native';
import { sideName } from '../data/logText';
import { setFeedNotice } from '../data/notifications';
import { bothDone, switchAt, useSwitchAfter } from '../state/feedClock';
import { useTimers } from '../state/TimerContext';

export function SwitchNudge() {
  const { ready, timer } = useTimers();
  const after = useSwitchAfter();
  const feed = timer?.kind === 'feed' ? timer : null;
  const { minutes } = after;
  const at = feed && switchAt(feed, minutes);
  const side = feed?.side;
  const done = !!feed && bothDone(feed, minutes);
  useEffect(() => {
    if (!ready || !after.ready) return;
    const wait = at ? at - Date.now() : 0;
    if (!at || !side || wait <= 0) return void setFeedNotice(null);
    const [here, there] = side === 'left' ? (['left', 'right'] as const) : (['right', 'left'] as const);
    void setFeedNotice({
      at: new Date(at),
      body:
        `Bé đã bú bên ${sideName(here)} ${minutes} phút. ` +
        (done ? 'Cả hai bên đã đủ số phút mẹ đặt.' : `Mẹ đổi sang bên ${sideName(there)} nhé.`),
    });
    const id = setTimeout(() => {
      /* Timers held back while the app was away fire on return, too late. */
      if (AppState.currentState === 'active' && Date.now() - at < 3000) Vibration.vibrate(250);
    }, wait);
    return () => clearTimeout(id);
  }, [ready, after, at, side, done, minutes]);
  return null;
}
