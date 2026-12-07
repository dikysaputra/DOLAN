import arenaMusic from '../../assets/audio/music/arena.mp3';
import homeMusic from '../../assets/audio/music/home.mp3';
import joinMusic from '../../assets/audio/music/join.mp3';
import leaderboardMusic from '../../assets/audio/music/leaderboard.mp3';
import quizMusic from '../../assets/audio/music/quiz.mp3';
import resultMusic from '../../assets/audio/music/result.mp3';
import splashMusic from '../../assets/audio/music/splash.mp3';

import achievementSfx from '../../assets/audio/sfx/achievement.mp3';
import clickSfx from '../../assets/audio/sfx/click.mp3';
import correctSfx from '../../assets/audio/sfx/correct.mp3';
import countdownSfx from '../../assets/audio/sfx/countdown.mp3';
import errorSfx from '../../assets/audio/sfx/error.mp3';
import joinRoomSfx from '../../assets/audio/sfx/join-room.mp3';
import rankUpSfx from '../../assets/audio/sfx/rank-up.mp3';
import selectSfx from '../../assets/audio/sfx/select.mp3';
import wrongSfx from '../../assets/audio/sfx/wrong.mp3';

export type BgmTrackName =
  | 'splash'
  | 'home'
  | 'join'
  | 'arena'
  | 'quiz'
  | 'result'
  | 'leaderboard';

export type SfxName =
  | 'click'
  | 'select'
  | 'correct'
  | 'wrong'
  | 'achievement'
  | 'rank-up'
  | 'join-room'
  | 'error'
  | 'countdown';

export interface AudioSettings {
  bgmEnabled: boolean;
  sfxEnabled: boolean;
  bgmVolume: number;
  sfxVolume: number;
  muted: boolean;
}

const STORAGE_KEY = 'dolan_audio_settings_v1';

const DEFAULT_SETTINGS: AudioSettings = {
  bgmEnabled: true,
  sfxEnabled: true,
  bgmVolume: 0.65,
  sfxVolume: 0.85,
  muted: false,
};

const BGM_SOURCES: Record<BgmTrackName, string> = {
  splash: splashMusic,
  home: homeMusic,
  join: joinMusic,
  arena: arenaMusic,
  quiz: quizMusic,
  result: resultMusic,
  leaderboard: leaderboardMusic,
};

const BGM_TRACK_SCALE: Record<BgmTrackName, number> = {
  splash: 0.7,
  home: 0.58,
  join: 0.42,
  arena: 0.65,
  quiz: 0.34,
  result: 0.68,
  leaderboard: 0.62,
};

const SFX_SOURCES: Record<SfxName, string> = {
  click: clickSfx,
  select: selectSfx,
  correct: correctSfx,
  wrong: wrongSfx,
  achievement: achievementSfx,
  'rank-up': rankUpSfx,
  'join-room': joinRoomSfx,
  error: errorSfx,
  countdown: countdownSfx,
};

const SFX_SCALE: Record<SfxName, number> = {
  click: 0.55,
  select: 0.6,
  correct: 0.85,
  wrong: 0.72,
  achievement: 0.9,
  'rank-up': 0.88,
  'join-room': 0.82,
  error: 0.72,
  countdown: 0.65,
};

const SFX_COOLDOWN_MS: Partial<Record<SfxName, number>> = {
  click: 70,
  select: 70,
  countdown: 450,
};

function clampVolume(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function loadSettings(): AudioSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AudioSettings>;
    return {
      bgmEnabled: parsed.bgmEnabled ?? DEFAULT_SETTINGS.bgmEnabled,
      sfxEnabled: parsed.sfxEnabled ?? DEFAULT_SETTINGS.sfxEnabled,
      bgmVolume:
        typeof parsed.bgmVolume === 'number'
          ? clampVolume(parsed.bgmVolume)
          : DEFAULT_SETTINGS.bgmVolume,
      sfxVolume:
        typeof parsed.sfxVolume === 'number'
          ? clampVolume(parsed.sfxVolume)
          : DEFAULT_SETTINGS.sfxVolume,
      muted: parsed.muted ?? DEFAULT_SETTINGS.muted,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

class WebAudioManager {
  private settings: AudioSettings = loadSettings();
  private listeners = new Set<(s: AudioSettings) => void>();

  private bgmAudio: HTMLAudioElement | null = null;
  private currentBgm: BgmTrackName | null = null;
  private desiredBgm: BgmTrackName | null = null;
  private transitionSeq = 0;

  private lastSfxAt: Partial<Record<SfxName, number>> = {};
  private sfxCache = new Map<SfxName, HTMLAudioElement>();
  private initialized = false;
  private unlocked = false;

  init(): void {
    if (this.initialized || typeof window === 'undefined') return;
    this.initialized = true;

    const unlockHandler = () => {
      if (this.unlocked) return;
      this.unlocked = true;
      if (this.desiredBgm && this.shouldPlayBgm() && !this.bgmAudio) {
        void this.playBgm(this.desiredBgm);
      } else if (this.bgmAudio && this.bgmAudio.paused && this.shouldPlayBgm()) {
        void this.bgmAudio.play().catch(() => {});
      }
    };

    window.addEventListener('pointerdown', unlockHandler, { passive: true });
    window.addEventListener('keydown', unlockHandler, { passive: true });
    window.addEventListener('touchstart', unlockHandler, { passive: true });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (this.bgmAudio && !this.bgmAudio.paused) {
          this.bgmAudio.pause();
        }
      } else if (this.desiredBgm && this.shouldPlayBgm()) {
        if (this.bgmAudio && this.currentBgm === this.desiredBgm) {
          void this.bgmAudio.play().catch(() => {});
        } else {
          void this.playBgm(this.desiredBgm);
        }
      }
    });

    window.addEventListener('pagehide', () => {
      this.disposeAll();
    });
  }

  subscribe(listener: (s: AudioSettings) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  getSettings(): AudioSettings {
    return { ...this.settings };
  }

  private persistAndNotify(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
    } catch {
      // Ignore storage quota errors
    }
    const snapshot = this.getSettings();
    this.listeners.forEach((cb) => cb(snapshot));
  }

  private shouldPlayBgm(): boolean {
    return !this.settings.muted && this.settings.bgmEnabled && this.settings.bgmVolume > 0;
  }

  private effectiveBgmVolume(track: BgmTrackName): number {
    if (!this.shouldPlayBgm()) return 0;
    return clampVolume(this.settings.bgmVolume * BGM_TRACK_SCALE[track]);
  }

  updateSettings(partial: Partial<AudioSettings>): void {
    this.settings = {
      ...this.settings,
      ...partial,
      bgmVolume:
        partial.bgmVolume !== undefined ? clampVolume(partial.bgmVolume) : this.settings.bgmVolume,
      sfxVolume:
        partial.sfxVolume !== undefined ? clampVolume(partial.sfxVolume) : this.settings.sfxVolume,
    };
    this.persistAndNotify();

    if (!this.shouldPlayBgm()) {
      void this.stopBgm(true);
      return;
    }

    if (this.bgmAudio && this.currentBgm) {
      this.bgmAudio.volume = this.effectiveBgmVolume(this.currentBgm);
      if (this.bgmAudio.paused && this.unlocked) {
        void this.bgmAudio.play().catch(() => {});
      }
    } else if (this.desiredBgm) {
      void this.playBgm(this.desiredBgm);
    }
  }

  toggleBgm(): void {
    this.updateSettings({ bgmEnabled: !this.settings.bgmEnabled });
  }

  toggleSfx(): void {
    this.updateSettings({ sfxEnabled: !this.settings.sfxEnabled });
  }

  toggleMuteAll(): void {
    this.updateSettings({ muted: !this.settings.muted });
  }

  resetSettings(): void {
    this.updateSettings({ ...DEFAULT_SETTINGS });
  }

  private async fadeAudioVolume(
    audio: HTMLAudioElement,
    fromVol: number,
    toVol: number,
    durationMs: number,
    seq: number
  ): Promise<void> {
    const steps = 6;
    const stepDelay = Math.max(20, Math.round(durationMs / steps));
    for (let i = 1; i <= steps; i++) {
      if (seq !== this.transitionSeq) return;
      const t = i / steps;
      audio.volume = clampVolume(fromVol + (toVol - fromVol) * t);
      await wait(stepDelay);
    }
  }

  async playBgm(track: BgmTrackName): Promise<void> {
    this.init();
    this.desiredBgm = track;

    if (!this.shouldPlayBgm()) {
      await this.stopBgm(false);
      return;
    }

    if (this.currentBgm === track && this.bgmAudio) {
      this.bgmAudio.volume = this.effectiveBgmVolume(track);
      if (this.bgmAudio.paused) {
        try {
          await this.bgmAudio.play();
          this.unlocked = true;
        } catch {
          // Awaiting user gesture unlock
        }
      }
      return;
    }

    const seq = ++this.transitionSeq;

    if (this.bgmAudio && this.currentBgm) {
      const oldAudio = this.bgmAudio;
      const startVol = oldAudio.volume;
      await this.fadeAudioVolume(oldAudio, startVol, 0, 200, seq);
      if (seq !== this.transitionSeq) return;
      oldAudio.pause();
      oldAudio.src = '';
      this.bgmAudio = null;
      this.currentBgm = null;
    }

    if (seq !== this.transitionSeq || !this.shouldPlayBgm()) return;

    const nextAudio = new Audio(BGM_SOURCES[track]);
    nextAudio.loop = true;
    nextAudio.preload = 'auto';
    nextAudio.volume = 0;

    this.bgmAudio = nextAudio;
    this.currentBgm = track;

    try {
      await nextAudio.play();
      this.unlocked = true;
      const targetVol = this.effectiveBgmVolume(track);
      await this.fadeAudioVolume(nextAudio, 0, targetVol, 240, seq);
    } catch {
      // Browser autoplay restriction: keep desiredBgm queued until user interacts
      nextAudio.pause();
      nextAudio.src = '';
      if (this.bgmAudio === nextAudio) {
        this.bgmAudio = null;
        this.currentBgm = null;
      }
    }
  }

  async stopBgm(preserveDesired = false): Promise<void> {
    if (!preserveDesired) {
      this.desiredBgm = null;
    }
    const seq = ++this.transitionSeq;

    if (!this.bgmAudio) {
      this.currentBgm = null;
      return;
    }

    const oldAudio = this.bgmAudio;
    const startVol = oldAudio.volume;
    await this.fadeAudioVolume(oldAudio, startVol, 0, 180, seq);
    if (seq !== this.transitionSeq) return;

    oldAudio.pause();
    oldAudio.src = '';
    this.bgmAudio = null;
    this.currentBgm = null;
  }

  playSfx(name: SfxName): void {
    this.init();
    this.unlocked = true;

    if (this.settings.muted || !this.settings.sfxEnabled || this.settings.sfxVolume <= 0) {
      return;
    }

    const cooldown = SFX_COOLDOWN_MS[name] ?? 0;
    const now = Date.now();
    const last = this.lastSfxAt[name] ?? 0;
    if (cooldown > 0 && now - last < cooldown) {
      return;
    }
    this.lastSfxAt[name] = now;

    const vol = clampVolume(this.settings.sfxVolume * SFX_SCALE[name]);
    let base = this.sfxCache.get(name);
    if (!base) {
      base = new Audio(SFX_SOURCES[name]);
      base.preload = 'auto';
      this.sfxCache.set(name, base);
    }

    const player = base.cloneNode(true) as HTMLAudioElement;
    player.volume = vol;
    void player.play().catch(() => {});
  }

  playAchievement(isHighScore = false): void {
    this.playSfx('achievement');
    if (isHighScore) {
      window.setTimeout(() => {
        this.playSfx('rank-up');
      }, 280);
    }
  }

  disposeAll(): void {
    ++this.transitionSeq;
    if (this.bgmAudio) {
      this.bgmAudio.pause();
      this.bgmAudio.src = '';
      this.bgmAudio = null;
      this.currentBgm = null;
    }
  }
}

export const audioManager = new WebAudioManager();
