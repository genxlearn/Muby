/* The soothing sound that is playing. It lives above every page, so it goes
   on when she leaves the player or locks the phone, and the bar at the
   bottom of the other pages controls the same one. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { requireOptionalNativeModule } from 'expo';
import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { durations, FIRST_SOUND, SoothingPlayer, Sound, sounds, SoundState } from '../data/soothing';

// Older development clients don't have this module. Keep the rest of Muby usable.
function loadAudio(): typeof import('expo-audio') | null {
  return requireOptionalNativeModule('ExpoAudio') ? require('expo-audio') : null;
}

type Minutes = (typeof durations)[number];
interface SoundApi extends SoundState {
  /** The one she played last, or the first of the list. */
  last: Sound;
  minutes: Minutes;
  setMinutes: (n: Minutes) => void;
  volume: number;
  setVolume: (n: number) => void;
  background: boolean;
  setBackground: (on: boolean) => void;
  toggle: (sound: Sound) => void;
  stop: () => void;
}
const LAST_KEY = 'muby.sound.last';
const MINUTES_KEY = 'muby.sound.minutes';
const LOCKED_KEY = 'muby.sound.locked';
const Ctx = createContext<SoundApi | null>(null);

/** For pieces that also render on the lock screen, above the provider. */
export const useOptionalSound = () => useContext(Ctx);
export const useSound = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useSound must be used within <SoundProvider>');
  return c;
};

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SoundState>({ playback: null });
  const [player] = useState(() => new SoothingPlayer(loadAudio(), setState));
  const [minutes, setMinutes] = useState<Minutes>(15);
  /** She has already used it since the launch; what was stored comes too late. */
  const touched = useRef(false);
  const [volume, setVolume] = useState(30);
  const [background, setBackground] = useState(true);
  const [last, setLast] = useState<Sound>(FIRST_SOUND);
  useEffect(() => {
    AsyncStorage.getItem(LAST_KEY)
      .then(id => {
        const found = sounds.find(x => x.id === id);
        /* Not over one she has already started. */
        if (found) setLast(cur => (cur === FIRST_SOUND ? found : cur));
      })
      .catch(() => {});
    /* How long it plays and whether it goes on with the phone locked are kept.
       The volume is not: it starts low every time, on purpose. */
    AsyncStorage.multiGet([MINUTES_KEY, LOCKED_KEY])
      .then(([[, m], [, on]]) => {
        const found = durations.find(d => String(d) === m);
        if (found && !touched.current) {
          player.setMinutes(found);
          setMinutes(found);
        }
        if (on === '0' && !touched.current) {
          player.setBackground(false);
          setBackground(false);
        }
      })
      .catch(() => {});
  }, [player]);
  useEffect(() => {
    const sub = AppState.addEventListener('change', s => player.onAppState(s === 'background'));
    return () => {
      sub.remove();
      player.stop();
    };
  }, [player]);
  const api = useMemo<SoundApi>(
    () => ({
      ...state,
      last,
      minutes,
      setMinutes: n => {
        touched.current = true;
        AsyncStorage.setItem(MINUTES_KEY, String(n)).catch(() => {});
        player.setMinutes(n);
        setMinutes(n);
      },
      volume,
      setVolume: n => {
        player.setVolume(n);
        setVolume(n);
      },
      background,
      setBackground: on => {
        touched.current = true;
        AsyncStorage.setItem(LOCKED_KEY, on ? '1' : '0').catch(() => {});
        player.setBackground(on);
        setBackground(on);
      },
      toggle: sound => {
        touched.current = true;
        setLast(sound);
        AsyncStorage.setItem(LAST_KEY, sound.id).catch(() => {});
        void player.toggle(sound);
      },
      stop: () => player.stop(),
    }),
    [state, last, player, minutes, volume, background],
  );
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
