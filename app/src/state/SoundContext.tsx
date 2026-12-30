/* The soothing sound that is playing. It lives above every page, so it goes
   on when she leaves the player or locks the phone, and the bar at the
   bottom of the other pages controls the same one. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { requireOptionalNativeModule } from 'expo';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';
import { durations, SoothingPlayer, Sound, sounds, SoundState } from '../data/soothing';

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
  const [volume, setVolume] = useState(30);
  const [background, setBackground] = useState(true);
  const [last, setLast] = useState<Sound>(sounds[0]);
  useEffect(() => {
    AsyncStorage.getItem(LAST_KEY)
      .then(id => {
        const found = sounds.find(x => x.id === id);
        /* Not over one she has already started. */
        if (found) setLast(cur => (cur === sounds[0] ? found : cur));
      })
      .catch(() => {});
  }, []);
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
        player.setBackground(on);
        setBackground(on);
      },
      toggle: sound => {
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
