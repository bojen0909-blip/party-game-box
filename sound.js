/**
 * 派對遊戲盒 — 雙聲道派對配樂、倒數計時緊張配樂、互動音效 & 中文人聲解說引擎
 * - 獨立開關：🎵 背景配樂 (BGM) 與 🔊 遊戲音效 (SFX)
 * - 零外部音檔依賴，iPhone Safari 離線也能完整運作！
 */

const SFX_KEY = 'partybox_sfx_v2';
const BGM_KEY = 'partybox_bgm_v2';

class PartyAudioEngine {
  constructor() {
    this.ctx = null;
    this.sfxOn = this._loadBool(SFX_KEY, true);
    this.bgmOn = this._loadBool(BGM_KEY, false); // 預設待首次互動開啟或由使用者自由切換，避免突兀
    this.bgmAutoWanted = this._loadBool(BGM_KEY, true); // 預設開局歡迎開音樂，待首次點擊喚醒
    this._bgmTimer = null;
    this._bgmStep = 0;
    this._bgmPausedForVideo = false;
    this._countdownTimer = null;
    this._unlocked = false;
  }

  _loadBool(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      if (v === null) return fallback;
      return v === '1';
    } catch {
      return fallback;
    }
  }

  _saveBool(key, val) {
    try {
      localStorage.setItem(key, val ? '1' : '0');
    } catch {
      // ignore
    }
  }

  /**
   * 首次使用者點擊時解鎖 iOS Safari Web Audio Context
   */
  unlock() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this._unlocked) {
      this._unlocked = true;
      if (this.bgmAutoWanted && !this._bgmPausedForVideo) {
        this.bgmOn = true;
        this._startBgmLoop();
      }
    }
    return this.ctx;
  }

  _ensureCtx(forBgm = false) {
    if (!forBgm && !this.sfxOn) return null;
    if (forBgm && (!this.bgmOn || this._bgmPausedForVideo)) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) this.ctx = new AudioCtx();
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleSfx() {
    this.sfxOn = !this.sfxOn;
    this._saveBool(SFX_KEY, this.sfxOn);
    if (this.sfxOn) {
      this.unlock();
      this.click();
    }
    return this.sfxOn;
  }

  toggleBgm() {
    this.unlock();
    this.bgmOn = !this.bgmOn;
    this.bgmAutoWanted = this.bgmOn;
    this._saveBool(BGM_KEY, this.bgmOn);
    if (this.bgmOn && !this._bgmPausedForVideo) {
      this._startBgmLoop();
    } else {
      this._stopBgmLoop();
    }
    return this.bgmOn;
  }

  /**
   * 播 YouTube 音樂或人聲朗讀時暫時壓低/暫停背景配樂，避免打架
   */
  setVideoDucking(active) {
    this._bgmPausedForVideo = Boolean(active);
    if (this._bgmPausedForVideo) {
      this._stopBgmLoop();
    } else if (this.bgmOn && this._unlocked) {
      this._startBgmLoop();
    }
  }

  /**
   * 可愛輕快派對桌遊背景配樂（活潑馬林巴木琴＋彈跳貝斯＋輕沙鈴，116 BPM）
   */
  _startBgmLoop() {
    if (this._bgmTimer) return;
    const stepMs = 258; // ~116 BPM 八分音符
    // C 大調活潑可愛循環旋律 (C5, E5, G5, A5, F5, D5...)
    const melody = [
      523.25, 0, 659.25, 783.99, 0, 659.25, 880.0, 783.99,
      698.46, 0, 659.25, 587.33, 0, 523.25, 587.33, 659.25,
      523.25, 0, 659.25, 783.99, 1046.5, 0, 880.0, 783.99,
      698.46, 783.99, 659.25, 587.33, 523.25, 0, 0, 0
    ];
    const bass = [
      130.81, 0, 196.0, 0, 130.81, 0, 196.0, 0,
      174.61, 0, 130.81, 0, 196.0, 0, 146.83, 0,
      130.81, 0, 196.0, 0, 220.0, 0, 164.81, 0,
      174.61, 0, 196.0, 0, 130.81, 0, 196.0, 0
    ];

    this._bgmTimer = setInterval(() => {
      const ctx = this._ensureCtx(true);
      if (!ctx || ctx.state !== 'running') return;
      const idx = this._bgmStep % melody.length;
      const mFreq = melody[idx];
      const bFreq = bass[idx];

      if (mFreq > 0) {
        this._toneRaw(ctx, mFreq, 0.16, 'triangle', 0.042, 0);
      }
      if (bFreq > 0) {
        this._toneRaw(ctx, bFreq, 0.18, 'sine', 0.055, 0);
      }
      if (idx % 2 === 1) {
        this._noiseRaw(ctx, 0.025, 0.014, 5200, 0);
      }
      this._bgmStep++;
    }, stepMs);
  }

  _stopBgmLoop() {
    if (this._bgmTimer) {
      clearInterval(this._bgmTimer);
      this._bgmTimer = null;
    }
  }

  /**
   * 倒數計時緊張配樂節拍（依剩餘秒數自動升高緊張感！）
   */
  countdownPulse(secondsLeft) {
    const ctx = this._ensureCtx(false);
    if (!ctx) return;
    if (secondsLeft <= 0) {
      this.timeUp();
      return;
    }
    if (secondsLeft <= 3) {
      // 最後 3 秒：超嗨雙響倒數＋上升音階！
      const pitch = 780 + (4 - secondsLeft) * 160;
      this._toneRaw(ctx, pitch, 0.11, 'triangle', 0.14, 0, pitch * 1.08);
      this._toneRaw(ctx, 180, 0.09, 'sine', 0.14, 0, 90);
      this._noiseRaw(ctx, 0.045, 0.08, 2200, 0.25);
    } else if (secondsLeft <= 5) {
      // 倒數 5～4 秒：心跳加速咚噠！
      this._toneRaw(ctx, 680, 0.08, 'triangle', 0.1, 0);
      this._toneRaw(ctx, 165, 0.08, 'sine', 0.12, 0, 75);
      this._toneRaw(ctx, 880, 0.05, 'sine', 0.06, 0.45);
    } else {
      // 一般倒數節奏感配樂（輕快滴答＋交替低音）
      const isEven = secondsLeft % 2 === 0;
      this._toneRaw(ctx, isEven ? 520 : 620, 0.055, 'triangle', 0.065, 0);
      this._toneRaw(ctx, isEven ? 150 : 196, 0.07, 'sine', 0.06, 0, 90);
    }
  }

  _toneRaw(ctx, freq, duration, type = 'sine', volume = 0.12, startOffset = 0, endFreq = null) {
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  _noiseRaw(ctx, duration, volume = 0.12, highpass = 800, startOffset = 0) {
    const now = ctx.currentTime + startOffset;
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) data[i] = Math.random() * 2 - 1;

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(highpass, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  _tone(freq, duration, type = 'sine', volume = 0.12, startOffset = 0, endFreq = null) {
    const ctx = this._ensureCtx(false);
    if (!ctx) return;
    this._toneRaw(ctx, freq, duration, type, volume, startOffset, endFreq);
  }

  _noise(duration, volume = 0.12, highpass = 800, startOffset = 0) {
    const ctx = this._ensureCtx(false);
    if (!ctx) return;
    this._noiseRaw(ctx, duration, volume, highpass, startOffset);
  }

  click() {
    this._tone(620, 0.045, 'triangle', 0.08, 0, 440);
  }

  flip() {
    this._tone(340, 0.09, 'sine', 0.11, 0, 720);
    this._tone(720, 0.07, 'triangle', 0.06, 0.05, 920);
  }

  hideCard() {
    this._tone(540, 0.08, 'sine', 0.08, 0, 300);
  }

  tick() {
    this._tone(880, 0.04, 'sine', 0.06);
  }

  urgentTick() {
    this._tone(1140, 0.07, 'square', 0.075);
  }

  timeUp() {
    this._tone(587.33, 0.15, 'sawtooth', 0.11, 0, 440);
    this._tone(440, 0.28, 'sawtooth', 0.12, 0.16, 293.66);
  }

  eliminate() {
    this._tone(320, 0.18, 'triangle', 0.14, 0, 150);
    this._tone(210, 0.28, 'sine', 0.13, 0.12, 90);
  }

  win() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, idx) => {
      this._tone(f, idx === notes.length - 1 ? 0.45 : 0.13, 'triangle', 0.13, idx * 0.085);
    });
  }

  hint() {
    this._tone(660, 0.09, 'sine', 0.1, 0, 880);
    this._tone(990, 0.14, 'triangle', 0.09, 0.08, 1240);
  }

  buzzer() {
    this._tone(880, 0.12, 'square', 0.13, 0, 1174);
    this._tone(1174, 0.22, 'triangle', 0.14, 0.1, 1318);
  }

  yes() {
    this._tone(587.33, 0.09, 'triangle', 0.12, 0);
    this._tone(880, 0.16, 'triangle', 0.13, 0.08);
  }

  no() {
    this._tone(260, 0.12, 'sawtooth', 0.09, 0, 210);
    this._tone(195, 0.18, 'sawtooth', 0.09, 0.11, 150);
  }

  neutral() {
    this._tone(440, 0.09, 'sine', 0.09, 0);
  }

  boom() {
    this._tone(140, 0.45, 'sawtooth', 0.22, 0, 28);
    this._tone(95, 0.55, 'sine', 0.25, 0.02, 22);
    this._noise(0.55, 0.24, 240, 0);
  }

  shutter() {
    this._noise(0.05, 0.2, 2400, 0);
    this._tone(1400, 0.035, 'triangle', 0.08, 0.01, 500);
    this._noise(0.06, 0.16, 1800, 0.06);
  }

  pop() {
    this._tone(420, 0.06, 'sine', 0.11, 0, 780);
  }

  beatKick() {
    this._tone(145, 0.12, 'sine', 0.22, 0, 44);
  }

  beatClap() {
    this._noise(0.09, 0.18, 1200, 0);
    this._tone(920, 0.04, 'triangle', 0.07, 0, 620);
  }

  beatDanger() {
    this._tone(1046.5, 0.09, 'square', 0.1, 0, 1320);
    this._noise(0.08, 0.16, 1600, 0.02);
  }
}

/**
 * 中文人聲語音解說控制器 (Web Speech API - 台灣繁體中文優先)
 */
class VoiceNarrator {
  constructor(audioEngine) {
    this.audio = audioEngine;
    this.speaking = false;
    this._voices = [];
    this._onStateChange = null;
    if ('speechSynthesis' in window) {
      const load = () => {
        this._voices = window.speechSynthesis.getVoices() || [];
      };
      load();
      window.speechSynthesis.onvoiceschanged = load;
    }
  }

  isSupported() {
    return 'speechSynthesis' in window;
  }

  _pickZhTwVoice() {
    if (!this._voices.length && 'speechSynthesis' in window) {
      this._voices = window.speechSynthesis.getVoices() || [];
    }
    return (
      this._voices.find((v) => /zh[-_]TW/i.test(v.lang)) ||
      this._voices.find((v) => /zh[-_]Hant/i.test(v.lang)) ||
      this._voices.find((v) => /^zh/i.test(v.lang)) ||
      null
    );
  }

  stop() {
    this.speaking = false;
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    this.audio.setVideoDucking(false);
    if (this._onStateChange) this._onStateChange(false);
  }

  speak(text, { onEnd, onStateChange } = {}) {
    if (!this.isSupported() || !text) {
      if (onEnd) onEnd();
      return false;
    }
    this.stop();
    this._onStateChange = onStateChange || null;

    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'zh-TW';
    utter.rate = 1.06;
    utter.pitch = 1.08;
    const voice = this._pickZhTwVoice();
    if (voice) utter.voice = voice;

    utter.onstart = () => {
      this.speaking = true;
      this.audio.setVideoDucking(true);
      if (this._onStateChange) this._onStateChange(true);
    };
    utter.onend = () => {
      this.speaking = false;
      this.audio.setVideoDucking(false);
      if (this._onStateChange) this._onStateChange(false);
      if (onEnd) onEnd();
    };
    utter.onerror = () => {
      this.speaking = false;
      this.audio.setVideoDucking(false);
      if (this._onStateChange) this._onStateChange(false);
    };

    try {
      window.speechSynthesis.speak(utter);
      return true;
    } catch {
      return false;
    }
  }
}

export const soundFX = new PartyAudioEngine();
export const voiceNarrator = new VoiceNarrator(soundFX);
