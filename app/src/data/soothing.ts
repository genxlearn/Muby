import type { AudioPlayer } from 'expo-audio';

export const sounds = [
  { id: 'shh', name: 'Tiếng shh-shh', icon: 'cloud', premium: false, source: require('../../assets/sounds/shh.wav') },
  { id: 'rain', name: 'Tiếng mưa rơi', icon: 'music', premium: true, source: require('../../assets/sounds/rain.wav') },
  { id: 'stream', name: 'Tiếng suối chảy', icon: 'cloud', premium: true, source: require('../../assets/sounds/stream.wav') },
  { id: 'heartbeat', name: 'Nhịp tim mô phỏng', icon: 'heart', premium: true, source: require('../../assets/sounds/heartbeat.wav') },
] as const;
export type Sound = typeof sounds[number];
export const durations = [15, 30, 45, 60] as const;
/** Only "Tiếng shh-shh" is free. The three others used to open up on days of
 *  intensity 4 and 5, so for two weeks of every Leap the list called all four
 *  sounds free and the frames, the paywall and the listing all disagreed. */
export function isLocked(sound: Sound, premium: boolean) {
  return sound.premium && !premium;
}

type Audio = Pick<typeof import('expo-audio'), 'createAudioPlayer' | 'setAudioModeAsync'>;
type Playback = { sound: Sound; seconds: number; loading: boolean };
export type SoundState = { playback: Playback | null; error?: string };
const failed = 'Muby chưa phát được âm thanh. Hãy thử lại.';

// One session for the lifetime of the app shell, including when the sheet
// is closed. Ignore stale native callbacks after switching tracks.
export class SoothingPlayer {
  private player?: AudioPlayer;
  private listener?: {remove(): void};
  private interval?: ReturnType<typeof setInterval>;
  private end = 0;
  private session = 0;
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
      this.tick();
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

  private tick() {
    if (!this.playback) return;
    const seconds = Math.ceil((this.end - Date.now()) / 1000);
    if (seconds <= 0) return this.stop();
    if (seconds !== this.playback.seconds) {
      this.playback = { ...this.playback, seconds };
      this.notify({ playback: this.playback });
    }
  }

  async toggle(sound: Sound) {
    const same = this.playback?.sound === sound;
    this.stop();
    if (same) return;
    if (!this.audio) return this.stop('Phiên bản Muby này chưa hỗ trợ phát âm thanh.');
    const id = this.session;
    const start = Date.now();
    this.end = start + this.minutes * 60000;
    this.playback = { sound, seconds: this.minutes * 60, loading: true };
    this.notify({ playback: this.playback });
    this.interval = setInterval(() => {
      if (this.playback?.loading && Date.now() - start >= 10000) this.stop(failed);
      else this.tick();
    }, 1000);
    try {
      await this.configure();
      if (id !== this.session) return;
      const player = this.audio.createAudioPlayer(sound.source, { updateInterval: 500 });
      this.player = player;
      player.loop = true;
      player.volume = this.volume / 100;
      this.listener = player.addListener('playbackStatusUpdate', status => {
        if (id !== this.session || !this.playback) return;
        // iOS can report a failed item while the player itself is still ready.
        if (status.error || status.playbackState === 'failed' || status.playbackState === 'error') return this.stop(failed);
        if (!this.playback.loading && status.timeControlStatus === 'paused'
          && !status.playing && !status.isBuffering && !status.didJustFinish) return this.stop();
        if (status.playing && this.playback.loading) {
          this.playback = { ...this.playback, loading: false };
          this.notify({ playback: this.playback });
        }
        this.tick();
      });
      player.play();
    } catch {
      if (id === this.session) this.stop(failed);
    }
  }
}
