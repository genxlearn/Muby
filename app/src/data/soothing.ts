import type { AudioPlayer } from 'expo-audio';

/** `about`: why it may calm the baby, and when it fits. */
export const sounds = [
  { id: 'womb', name: 'Tiếng trong bụng mẹ', about: 'Tim mẹ, tiếng ùng ục bé đã quen. Hợp bé mới sinh.', icon: 'heart', premium: true, source: require('../../assets/sounds/womb.wav') },
  { id: 'waves', name: 'Tiếng sóng biển', about: 'Trầm, lên xuống chậm và đều. Hợp lúc ru bé ngủ.', icon: 'sparkle', premium: true, source: require('../../assets/sounds/waves.wav') },
  { id: 'shh', name: 'Tiếng shh-shh', about: 'Như tiếng mẹ suỵt khẽ bên tai. Hợp lúc bé đang khóc.', icon: 'moon', premium: false, source: require('../../assets/sounds/shh.wav') },
  { id: 'rain', name: 'Tiếng mưa rơi', about: 'Đều đều, che bớt tiếng động trong nhà. Hợp giấc ngày.', icon: 'music', premium: true, source: require('../../assets/sounds/rain.wav') },
  { id: 'stream', name: 'Tiếng suối chảy', about: 'Tiếng nước êm, trầm hơn tiếng mưa. Hợp lúc bé lim dim.', icon: 'sparkle', premium: true, source: require('../../assets/sounds/stream.wav') },
  { id: 'heartbeat', name: 'Nhịp tim mô phỏng', about: 'Nhịp đều như lúc bé áp vào ngực mẹ. Hợp lúc bế ru.', icon: 'heart', premium: true, source: require('../../assets/sounds/heartbeat.wav') },
] as const;
export type Sound = typeof sounds[number];
export const durations = [15, 30, 45, 60] as const;
/** What the play button starts before she has chosen one herself. */
export const FIRST_SOUND: Sound = sounds.find(s => !s.premium)!;
/** Only "Tiếng shh-shh" is free. The others used to open up on days of
 *  intensity 4 and 5, so for two weeks of every Leap the list called all four
 *  sounds free and the frames, the paywall and the listing all disagreed. */
export function isLocked(sound: Sound, premium: boolean) {
  return sound.premium && !premium;
}

type Audio = Pick<typeof import('expo-audio'), 'createAudioPlayer' | 'setAudioModeAsync'>;
/** `seconds` left on the timer. It stands still while paused. */
export type Playback = { sound: Sound; seconds: number; loading: boolean; paused: boolean };
export type SoundState = { playback: Playback | null; error?: string };
const failed = 'Muby chưa phát được âm thanh. Hãy thử lại.';

// One session for the lifetime of the app shell, whatever page she is on. Ignore stale native callbacks after switching tracks.
export class SoothingPlayer {
  private player?: AudioPlayer;
  private listener?: {remove(): void};
  private interval?: ReturnType<typeof setInterval>;
  private end = 0;
  private session = 0;
  /** When it last went on again. A status from before that still says paused. */
  private resumed = 0;
  /** Stopped by the phone, not by her: it may come back by itself. */
  private cut = false;
  /** Seconds in a row without sound while there should be some. */
  private silent = 0;
  private playback: Playback | null = null;
  private volume = 30;
  private minutes = 15;
  private background = true;
  private modes = Promise.resolve();

  constructor(private audio: Audio | null, private notify: (state: SoundState) => void) {}

  private configure() {
    const mode = { playsInSilentMode: true, shouldPlayInBackground: this.background, interruptionMode: 'mixWithOthers' as const };
    const pending = this.modes.then(() => this.audio?.setAudioModeAsync(mode));
    this.modes = pending.catch(() => {});
    return pending;
  }

  stop(error?: string) {
    this.session++;
    clearInterval(this.interval);
    this.listener?.remove();
    this.listener = undefined;
    this.player?.pause();
    this.player?.remove();
    this.player = undefined;
    this.playback = null;
    this.cut = false;
    this.silent = 0;
    this.notify({ playback: null, error });
  }

  setVolume(value: number) {
    this.volume = Math.max(0, Math.min(100, value));
    if (this.player) this.player.volume = this.volume / 100;
  }

  setMinutes(value: typeof durations[number]) {
    this.minutes = value;
    if (this.playback) {
      this.end = Date.now() + value * 60000;
      if (this.playback.paused) this.show({ seconds: value * 60 });
      else this.tick();
    }
  }

  setBackground(value: boolean) {
    this.background = value;
    const id = this.session;
    if (this.playback) void this.configure().catch(() => {
      if (id === this.session) this.stop(failed);
    });
  }

  onAppState(backgrounded: boolean) {
    if (backgrounded && !this.background && this.playback) this.stop();
    else this.tick();
  }

  private show(change: Partial<Playback>) {
    if (!this.playback) return;
    this.playback = { ...this.playback, ...change };
    this.notify({ playback: this.playback });
  }

  /** Holds the sound and the time left on it. */
  pause() {
    if (!this.playback || this.playback.paused || this.playback.loading) return;
    this.tick();
    if (!this.playback) return;
    this.cut = false;
    this.show({ paused: true });
    this.player?.pause();
  }

  /** A phone call or another app took the sound. The player is left alone, so
   *  that iOS can hand the sound back when the call is over. */
  private hold() {
    this.tick();
    if (!this.playback) return;
    this.cut = true;
    this.show({ paused: true });
  }

  /** The time left counts again from now. */
  private goOn(seconds: number) {
    this.end = Date.now() + seconds * 1000;
    this.resumed = Date.now();
    this.cut = false;
    this.silent = 0;
    this.show({ paused: false });
  }

  /** The words must never say "Đang phát" over silence: ask once more for a
   *  sound that did not start, and if it stays silent show it as paused. */
  private watch() {
    if (!this.playback || !this.player || this.playback.paused) return;
    if (this.player.playing) {
      this.silent = 0;
      if (this.playback.loading) this.show({ loading: false });
      return;
    }
    this.silent++;
    if (this.silent === 2 || this.silent === 4) {
      try {
        this.player.play();
      } catch {
        /* The next round decides. */
      }
    } else if (this.silent >= 6 && !this.playback.loading) this.hold();
  }

  resume() {
    if (!this.playback?.paused) return;
    try {
      this.player?.play();
      this.goOn(this.playback.seconds);
    } catch {
      /* During a call iOS refuses. It stays paused, with the time kept. */
      this.notify({ playback: this.playback, error: failed });
    }
  }

  private tick() {
    if (!this.playback || this.playback.paused) return;
    const seconds = Math.ceil((this.end - Date.now()) / 1000);
    if (seconds <= 0) return this.stop();
    if (seconds !== this.playback.seconds) this.show({ seconds });
  }

  /** Pause or go on with the sound that is up; any other sound takes over. */
  async toggle(sound: Sound) {
    if (this.playback?.sound === sound) {
      if (this.playback.loading) return this.stop();
      return this.playback.paused ? this.resume() : this.pause();
    }
    this.stop();
    if (!this.audio) return this.stop('Phiên bản Muby này chưa hỗ trợ phát âm thanh.');
    const id = this.session;
    const start = Date.now();
    this.end = start + this.minutes * 60000;
    this.playback = { sound, seconds: this.minutes * 60, loading: true, paused: false };
    this.notify({ playback: this.playback });
    this.interval = setInterval(() => {
      this.watch();
      if (this.playback?.loading && Date.now() - start >= 10000) this.stop(failed);
      else this.tick();
    }, 1000);
    try {
      await this.configure();
      if (id !== this.session) return;
      const player = this.audio.createAudioPlayer(sound.source, {
        updateInterval: 500,
        /* Without it every pause makes iOS switch the sound off 0.1 s later,
           and a sound started in between went silent with it. */
        keepAudioSessionActive: true,
      });
      this.player = player;
      player.loop = true;
      player.volume = this.volume / 100;
      this.listener = player.addListener('playbackStatusUpdate', status => {
        if (id !== this.session || !this.playback) return;
        // iOS can report a failed item while the player itself is still ready.
        if (status.error || status.playbackState === 'failed' || status.playbackState === 'error') return this.stop(failed);
        if (this.playback.paused) {
          if (this.cut && status.playing && player.playing) this.goOn(this.playback.seconds);
          return;
        }
        /* Something outside Muby stopped it, a phone call for one. */
        if (!this.playback.loading && !player.playing && Date.now() - this.resumed > 1500
          && status.timeControlStatus === 'paused'
          && !status.playing && !status.isBuffering && !status.didJustFinish) return this.hold();
        if (status.playing && this.playback.loading) this.show({ loading: false });
        this.tick();
      });
      player.play();
    } catch {
      if (id === this.session) this.stop(failed);
    }
  }
}
