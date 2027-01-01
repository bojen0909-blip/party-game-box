/**
 * 派對遊戲盒 v4.3 — 第 26 款遊戲：🎤 副歌接唱王
 * - 內建 32 首零版權封鎖 Apple iTunes 30 秒高音質原曲（24 首共用金曲 ＋ 8 首 KTV 必唱副歌神曲）
 * - 支援「播一小段副歌 → 自動驟停／手動 DJ 切歌 → 指定挑戰者接唱下一句 → 唱對才得分」
 * - 停歌後支援：重聽剛剛副歌、從停歌處續播原曲對答案、偷看前一句引導詞、展開標準歌詞（裁判用）
 * - 雙判定模式：現場唱＋裁判給分（+2 / +1 / 0）＆ 電腦驗詞（zh-TW 語音收音／打字輸入 LCS 命中率）
 * - 支援 2～8 位挑戰者輪流計分、隨機抽接唱者、結算歌神排行、盲唱隱藏歌名、線上搜歌加進歌單、QR 開房同步！
 */

import { BUILTIN_SONGS, loadCustomSongs } from './party-data.js';
import { soundFX } from './sound.js';
import { PARTY_GAMES, encodePartyRoom, buildPartyShareUrl, seededShuffle } from './room-sync.js';

const CHORUS_CUSTOM_KEY = 'partybox_chorus_custom_v1';

export const CHORUS_EXTRA_SONGS = [
  {
    id: 'k1',
    era: 'modern',
    eraLabel: '🔥 KTV 必唱副歌',
    title: '小幸運',
    artist: '田馥甄',
    year: '2015',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/87/c4/06/87c40661-1f9e-83ce-261f-dadd787ec9b9/mzaf_14843794054582554985.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/69/87/7f/69877fbc-cd2c-bb9b-2397-5f3ed14a04a8/Hebe_Little_Happiness_1400.jpg/300x300bb.jpg',
    lyricPrompt: '原來你是我最想留住的幸運，原來我們和愛情曾經靠得那麼近……',
    lyricAnswer: '那為我對抗世界的決定，那陪我淋的雨'
  },
  {
    id: 'k2',
    era: 'classic',
    eraLabel: '📻 華語經典老歌',
    title: '十年',
    artist: '陳奕迅',
    year: '2003',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/31/d1/7f/31d17fc7-c481-1e6a-0c62-89f144485e51/mzaf_5253302025997676411.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/56/e6/66/56e6661d-e570-782f-fbc8-e7b12e38f1a7/EEG3035V1-_-.jpg/300x300bb.jpg',
    lyricPrompt: '十年之前，我不認識你，你不屬於我……',
    lyricAnswer: '我們還是一樣，陪在一個陌生人左右'
  },
  {
    id: 'k3',
    era: 'modern',
    eraLabel: '🔥 KTV 必唱副歌',
    title: '突然好想你',
    artist: '五月天',
    year: '2008',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/80/aa/a2/80aaa2ca-171a-b74b-72de-81fcc8cdec0f/mzaf_2062386005950218021.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music69/v4/fd/ba/9e/fdba9e89-6336-d3e4-ee00-94184f9a5c2c/BD0016-_-.jpg/300x300bb.jpg',
    lyricPrompt: '突然好想你，你會在哪裡……',
    lyricAnswer: '過得快樂或委屈'
  },
  {
    id: 'k4',
    era: 'classic',
    eraLabel: '📻 華語經典老歌',
    title: '倒帶',
    artist: '蔡依林',
    year: '2004',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/2b/97/db/2b97db0a-0788-9a4c-9497-04562a6f02ec/mzaf_17970691770831062201.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/d9/e6/fb/d9e6fb64-51bb-f91e-f7e7-0d4969f898a5/884977313550.jpg/300x300bb.jpg',
    lyricPrompt: '終於看開愛回不來，而你總是太晚明白……',
    lyricAnswer: '最後才把話說開，哭著求我留下來'
  },
  {
    id: 'k5',
    era: 'classic',
    eraLabel: '📻 華語經典老歌',
    title: '愛如潮水',
    artist: '張信哲',
    year: '1994',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/6d/66/f4/6d66f463-1f42-b6e2-4c2a-f51cefe3778a/mzaf_1247458664458442695.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/98/fd/e8/98fde8f3-1ff6-d037-6053-b051461468ce/886444716215.jpg/300x300bb.jpg',
    lyricPrompt: '答應我你從此不在深夜裡徘徊……',
    lyricAnswer: '不要輕易嘗試放縱的滋味'
  },
  {
    id: 'k6',
    era: 'classic',
    eraLabel: '📻 華語經典老歌',
    title: '晴天',
    artist: '周杰倫',
    year: '2003',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/20/d0/e7/20d0e7db-9c12-795a-d738-2fc3dde4ac9a/mzaf_10317517925583301645.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/45/8a/e4/458ae484-dc8b-5683-ce04-8d2948346462/JAY.jpg/300x300bb.jpg',
    lyricPrompt: '刮風這天，我試過握著你手，但偏偏雨漸漸大到我看你不見……',
    lyricAnswer: '還要多久，我才能在妳身邊'
  },
  {
    id: 'k7',
    era: 'modern',
    eraLabel: '🔥 KTV 必唱副歌',
    title: '修煉愛情',
    artist: '林俊傑',
    year: '2013',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/2c/27/bd/2c27bdb9-cfed-0c51-33c7-c92b1bfd4f87/mzaf_14472512472316297311.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/86/80/48/86804834-eb90-62a1-2170-cd96f9963cac/4711099729722.jpg/300x300bb.jpg',
    lyricPrompt: '修煉愛情的心酸，學會放好以前的渴望……',
    lyricAnswer: '我們那些信仰，要忘記多難'
  },
  {
    id: 'k8',
    era: 'classic',
    eraLabel: '📻 華語經典老歌',
    title: '原來你什麼都不要',
    artist: '張惠妹',
    year: '1996',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/c0/2a/fc/c02afc57-0454-dc98-9b3c-c1c89d387d70/mzaf_610637912954967285.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/e5/39/46/e53946f6-3356-0c27-0cb9-5e7a265edb95/4715202200283.jpg/300x300bb.jpg',
    lyricPrompt: '原來你什麼都不想要，我不要你的承諾，不要你的永遠……',
    lyricAnswer: '只要你真真切切愛我一遍'
  }
];

const CHORUS_PENALTIES = [
  '🎤 用「超級深情歌劇腔」重唱剛剛那句！',
  '😂 學「機器人沒電」的語氣把標準歌詞唸一遍！',
  '🙌 站起來雙手比愛心大喊：「我會練好這首歌！」',
  '🥤 幫大家倒飲料，或一口氣喝三大口水潤潤喉！',
  '🐱 全句改成「喵喵喵」配節奏哼完！',
  '🕺 跳 5 秒超浮誇 KTV 巨星謝幕動作！'
];

function $(id) {
  return document.getElementById(id);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function loadChorusCustomSongs() {
  try {
    const raw = localStorage.getItem(CHORUS_CUSTOM_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveChorusCustomSongs(list) {
  try {
    localStorage.setItem(CHORUS_CUSTOM_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

/**
 * 歌詞正規化：去空白、標點、括號註解，統一大小寫、常見簡繁與同音常見字
 */
function normalizeLyricChars(raw) {
  const charMap = {
    // 常見簡繁
    '爱': '愛', '听': '聽', '来': '來', '话': '話', '气': '氣', '强': '強',
    '乌': '烏', '酱': '醬', '热': '熱', '学': '學', '猫': '貓', '楼': '樓',
    '机': '機', '头': '頭', '点': '點', '风': '風', '恋': '戀', '梦': '夢',
    '国': '國', '华': '華', '声': '聲', '乐': '樂', '这': '這', '里': '裡',
    '们': '們', '为': '為', '与': '與', '无': '無', '飞': '飛', '开': '開',
    '样': '樣', '对': '對', '说': '說', '欢': '歡', '过': '過', '会': '會',
    '记': '記', '让': '讓', '边': '邊', '谁': '誰', '远': '遠', '错': '錯',
    '还': '還', '进': '進', '经': '經', '时': '時', '间': '間', '伤': '傷',
    '泪': '淚', '痛': '痛', '难': '難', '忘': '忘', '觉': '覺', '从': '從',
    '宠': '寵', '猫': '貓', '娇': '嬌', '笑': '笑', '儿': '兒', '两': '兩',
    // 常見同音容錯（避免語音辨識或打字差一字就誤判）
    '妳': '你', '牠': '他', '她': '他', '祂': '他',
    '得': '的', '地': '的',
    '再': '在',
    '哪': '那',
    '作': '做'
  };
  const cleaned = String(raw || '')
    .replace(/（[^）]*）|\([^)]*\)|\[[^\]]*\]/g, '')
    .toLowerCase()
    .replace(/[\s,，。!！?？、；;:：·\-_'"“”‘’《》「」『』~～…\.]/g, '');

  return Array.from(cleaned).map((ch) => charMap[ch] || ch);
}

/**
 * 計算接唱歌詞與標準歌詞的相似度（LCS 最長共同子序列）
 * - >= 85%: 完美接唱 (+2 分)
 * - >= 60%: 唱對過關 (+1 分)
 * - <  60%: 未達標 (0 分)
 */
export function evaluateLyricMatch(rawInput, expectedAnswer) {
  const expDisplay = String(expectedAnswer || '')
    .replace(/（[^）]*）|\([^)]*\)|\[[^\]]*\]/g, '')
    .replace(/[\s,，。!！?？、；;:：·\-_'"“”‘’《》「」『』~～…\.]/g, '');
  const expChars = normalizeLyricChars(expectedAnswer);
  const expDisplayChars = Array.from(expDisplay);
  const inpChars = normalizeLyricChars(rawInput);

  if (!expChars.length || !inpChars.length) {
    return {
      percent: 0,
      points: 0,
      tier: 'fail',
      passed: false,
      perfect: false,
      tiles: expDisplayChars.map((ch) => ({ ch, hit: false }))
    };
  }

  const m = expChars.length;
  const n = inpChars.length;
  const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (expChars[i - 1] === inpChars[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = dp[i - 1][j] >= dp[i][j - 1] ? dp[i - 1][j] : dp[i][j - 1];
      }
    }
  }

  // 回溯標記標準歌詞哪些字被唱中
  const hitMask = new Array(m).fill(false);
  let i = m;
  let j = n;
  while (i > 0 && j > 0) {
    if (expChars[i - 1] === inpChars[j - 1]) {
      hitMask[i - 1] = true;
      i -= 1;
      j -= 1;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) {
      i -= 1;
    } else {
      j -= 1;
    }
  }

  const lcsLen = dp[m][n];
  const percent = Math.round((lcsLen / m) * 100);
  let tier = 'fail';
  let points = 0;
  if (percent >= 85) {
    tier = 'perfect';
    points = 2;
  } else if (percent >= 60) {
    tier = 'pass';
    points = 1;
  }

  return {
    percent,
    points,
    tier,
    passed: points > 0,
    perfect: points === 2,
    tiles: expDisplayChars.map((ch, idx) => ({ ch, hit: Boolean(hitMask[idx]) }))
  };
}

function searchItunesJsonp(term, limit = 6) {
  return new Promise((resolve) => {
    const cbName = '__chorusItunes_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
    const script = document.createElement('script');
    const timer = setTimeout(() => {
      cleanup();
      resolve([]);
    }, 8000);
    function cleanup() {
      clearTimeout(timer);
      delete window[cbName];
      script.remove();
    }
    window[cbName] = (data) => {
      cleanup();
      const items = (data?.results || [])
        .filter((r) => r.previewUrl)
        .map((r) => ({
          title: r.trackName || '',
          artist: r.artistName || '',
          year: r.releaseDate ? String(r.releaseDate).slice(0, 4) : '熱門',
          previewUrl: r.previewUrl,
          artwork: (r.artworkUrl100 || '').replace('100x100bb', '300x300bb')
        }));
      resolve(items);
    };
    script.onerror = () => {
      cleanup();
      resolve([]);
    };
    script.src = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&country=TW&media=music&entity=song&limit=${limit}&callback=${cbName}`;
    document.head.appendChild(script);
  });
}

export function initChorusGame(hostApi) {
  const { showToast, openQrModal, openActionModal, triggerConfetti } = hostApi;

  const state = {
    room: null,
    filter: 'all', // all | classic | modern | custom
    cutSeconds: 8, // 5 | 8 | 12 | 0 (0 = 手動 DJ 切歌)
    singLimit: 15, // 10 | 15 | 0 (0 = 不限時)
    judgeMode: 'judge', // judge | auto
    blindMode: false,
    players: [
      { name: '1 號挑戰者', score: 0 },
      { name: '2 號挑戰者', score: 0 },
      { name: '3 號挑戰者', score: 0 },
      { name: '4 號挑戰者', score: 0 }
    ],
    activePlayerIdx: 0,
    deck: [],
    songIdx: 0,
    phase: 'ready', // ready | playing | singing | judged
    playbackKind: null, // null | 'snippet' | 'replay' | 'verify' | 'full'
    stoppedAt: 0,
    singRemaining: 15,
    singPaused: false,
    promptShown: false,
    answerShown: false,
    lastJudge: null, // { points, tier, msg, penalty?, matchResult?, playerName }
    guessInput: '',
    isListening: false,
    audioEl: null,
    stopTimer: null,
    progressTimer: null,
    singTimer: null,
    recognition: null,
    searchResults: [],
    searchLoading: false
  };

  function ensureAudio() {
    if (!state.audioEl) {
      const a = new Audio();
      a.preload = 'auto';
      a.playsInline = true;
      state.audioEl = a;
    }
    return state.audioEl;
  }

  function clearAudioTimers() {
    clearTimeout(state.stopTimer);
    state.stopTimer = null;
    clearInterval(state.progressTimer);
    state.progressTimer = null;
  }

  function clearSingTimer() {
    clearInterval(state.singTimer);
    state.singTimer = null;
  }

  function stopSpeech() {
    if (state.recognition) {
      try { state.recognition.stop(); } catch {}
      state.recognition = null;
    }
    state.isListening = false;
  }

  function stopAudioOnly() {
    clearAudioTimers();
    if (state.audioEl) {
      try { state.audioEl.pause(); } catch {}
      state.audioEl.onloadedmetadata = null;
      state.audioEl.onerror = null;
    }
    state.playbackKind = null;
    soundFX.setVideoDucking(false);
  }

  function stopAllActivities() {
    stopAudioOnly();
    clearSingTimer();
    stopSpeech();
  }

  function getAllChorusSongs() {
    const sharedCustom = loadCustomSongs().filter((s) => s.previewUrl && s.lyricAnswer);
    const chorusCustom = loadChorusCustomSongs();
    const base = [...CHORUS_EXTRA_SONGS, ...BUILTIN_SONGS.filter((s) => s.previewUrl && s.lyricAnswer)];
    return [...chorusCustom, ...sharedCustom, ...base];
  }

  function getFilteredPool() {
    const all = getAllChorusSongs();
    if (state.filter === 'classic') return all.filter((s) => s.era === 'classic');
    if (state.filter === 'modern') return all.filter((s) => s.era !== 'classic');
    if (state.filter === 'custom') return all.filter((s) => s.isChorusCustom || s.isCustom);
    return all;
  }

  function rebuildDeck(seedOverride = null) {
    let pool = getFilteredPool();
    if (!pool.length) {
      if (state.filter === 'custom') showToast('尚未加歌，先顯示全部 32 首金曲！');
      pool = getAllChorusSongs();
    }
    state.deck = seedOverride !== null ? seededShuffle(pool, seedOverride, 77) : [...pool].sort(() => Math.random() - 0.5);
    state.songIdx = 0;
    resetRoundState();
  }

  function currentSong() {
    if (!state.deck.length) rebuildDeck(state.room ? state.room.seed : null);
    return state.deck[state.songIdx % state.deck.length];
  }

  function resetRoundState() {
    stopAllActivities();
    state.phase = 'ready';
    state.stoppedAt = 0;
    state.singRemaining = state.singLimit;
    state.singPaused = false;
    state.promptShown = false;
    state.answerShown = false;
    state.lastJudge = null;
    state.guessInput = '';
  }

  function renderRoomBar() {
    const box = $('chorus-room-bar');
    if (!box) return;
    const meta = PARTY_GAMES.find((g) => g.id === 'chorus');
    if (!state.room) {
      box.innerHTML = `
        <div class="grb-left">
          <span>📱 目前為本機同桌接唱</span>
          <span class="badge-pill">🎶 ${state.deck.length} 首原曲</span>
        </div>
        <div class="grb-actions">
          <button type="button" class="chip-btn accent-chip" id="btn-chorus-create-room">🌐 開房產生 QR／代碼</button>
        </div>
      `;
      $('btn-chorus-create-room')?.addEventListener('click', () => {
        soundFX.click();
        const seed = Math.floor(Math.random() * 65536);
        const code = encodePartyRoom('chorus', { playerCount: state.players.length, modeOpt: 0, seed });
        state.room = { code, playerCount: state.players.length, seed, round: 1 };
        rebuildDeck(seed);
        renderRoomBar();
        render();
        openQrModal(code, buildPartyShareUrl(code, 1), `${meta.emoji} ${meta.title} 房間`);
        showToast(`已建立房間 ${code}！同房歌單順序完全同步`);
      });
    } else {
      box.innerHTML = `
        <div class="grb-left">
          <span>🌐 房間 <strong class="mono-accent">${state.room.code}</strong></span>
          <span class="badge-pill">同步第 ${state.room.round} 首</span>
        </div>
        <div class="grb-actions">
          <button type="button" class="chip-btn" id="btn-chorus-room-prev">◀ 上一首</button>
          <button type="button" class="chip-btn" id="btn-chorus-room-next">下一首 ▶</button>
          <button type="button" class="chip-btn accent-chip" id="btn-chorus-room-qr">📲 QR／代碼</button>
          <button type="button" class="chip-btn" id="btn-chorus-room-exit">退出房間</button>
        </div>
      `;
      $('btn-chorus-room-prev')?.addEventListener('click', () => {
        if (state.room.round <= 1) return;
        soundFX.click();
        state.room.round -= 1;
        state.songIdx = (state.room.round - 1) % state.deck.length;
        resetRoundState();
        renderRoomBar();
        render();
      });
      $('btn-chorus-room-next')?.addEventListener('click', () => {
        soundFX.click();
        state.room.round += 1;
        state.songIdx = (state.room.round - 1) % state.deck.length;
        resetRoundState();
        renderRoomBar();
        render();
      });
      $('btn-chorus-room-qr')?.addEventListener('click', () => {
        soundFX.click();
        openQrModal(state.room.code, buildPartyShareUrl(state.room.code, state.room.round), `${meta.emoji} ${meta.title} 房間`);
      });
      $('btn-chorus-room-exit')?.addEventListener('click', () => {
        soundFX.click();
        state.room = null;
        renderRoomBar();
        showToast('已切回本機模式');
      });
    }
  }

  function startSingCountdown() {
    clearSingTimer();
    if (!state.singLimit || state.singLimit <= 0) return;
    state.singRemaining = state.singLimit;
    state.singPaused = false;
    soundFX.countdownPulse(state.singRemaining);

    state.singTimer = setInterval(() => {
      if (state.singPaused || state.phase !== 'singing') return;
      state.singRemaining -= 1;
      const clockEl = $('chorus-sing-clock');
      if (clockEl) {
        clockEl.textContent = `${Math.max(0, state.singRemaining)} 秒`;
        clockEl.classList.toggle('urgent', state.singRemaining <= 5);
      }
      if (state.singRemaining <= 0) {
        clearSingTimer();
        soundFX.timeUp();
        showToast('⏱️ 接唱時間到！快判定有沒有唱對吧！');
      } else {
        soundFX.countdownPulse(state.singRemaining);
      }
    }, 1000);
  }

  function triggerChorusCutOff(manual = false) {
    const audio = state.audioEl;
    if (audio && Number.isFinite(audio.currentTime) && audio.currentTime > 0.2) {
      state.stoppedAt = audio.currentTime;
    } else if (!state.stoppedAt) {
      state.stoppedAt = state.cutSeconds > 0 ? state.cutSeconds : 5;
    }
    stopAudioOnly();
    soundFX.timeUp();
    state.phase = 'singing';
    state.promptShown = false;
    state.answerShown = false;
    render();
    startSingCountdown();
    showToast(manual ? '✋ 手動切歌！換你接唱下一句！' : '🚨 音樂驟停！換你接唱下一句！');
  }

  function playTrackSegment({ startSec = 0, durationSec = 8, kind = 'snippet', onAutoEnd = null }) {
    const song = currentSong();
    if (!song?.previewUrl) {
      showToast('這首歌目前沒有試聽音檔，請換下一首！');
      return;
    }
    stopAudioOnly();
    soundFX.unlock();
    soundFX.setVideoDucking(true);
    state.playbackKind = kind;

    const audio = ensureAudio();
    audio.loop = false;
    const safeStart = Math.max(0, Math.min(26, startSec));
    const maxAvail = 29.8 - safeStart;
    const actualDur = durationSec > 0 ? Math.min(durationSec, Math.max(1.5, maxAvail)) : Math.max(3, maxAvail);

    const statusEl = $('chorus-play-status');
    if (statusEl) statusEl.textContent = '⏳ 正在載入高音質副歌原曲…';

    const begin = () => {
      try { audio.currentTime = safeStart; } catch {}
      const startTs = Date.now();
      const p = audio.play();
      const afterPlay = () => {
        if (safeStart > 0 && Math.abs(audio.currentTime - safeStart) > 1.2) {
          try { audio.currentTime = safeStart; } catch {}
        }
        const barEl = $('chorus-progress-fill');
        const cdEl = $('chorus-cut-countdown');
        if (statusEl) {
          if (kind === 'snippet') {
            statusEl.textContent = state.cutSeconds > 0
              ? `🎶 副歌播放中！${actualDur.toFixed(0)} 秒後突然停歌…`
              : '🎛️ 手動 DJ 播放中！覺得抓到點就按「就在這停！」';
          } else if (kind === 'replay') {
            statusEl.textContent = '🔁 重聽剛剛播放的副歌片段…';
          } else if (kind === 'verify') {
            statusEl.textContent = '🔊 從停歌處續播原曲對答案中…';
          } else {
            statusEl.textContent = '🎉 播放完整 30 秒高潮大合唱！';
          }
        }
        state.progressTimer = setInterval(() => {
          const elapsed = (Date.now() - startTs) / 1000;
          const pct = Math.min(100, (elapsed / actualDur) * 100);
          if (barEl) barEl.style.width = `${pct}%`;
          if (cdEl) cdEl.textContent = `${Math.max(0, actualDur - elapsed).toFixed(1)} 秒`;
        }, 70);

        state.stopTimer = setTimeout(() => {
          if (onAutoEnd) {
            onAutoEnd();
          } else {
            stopAudioOnly();
            const st = $('chorus-play-status');
            if (st) st.textContent = kind === 'verify' ? '✅ 原曲對答案完畢！快給分吧！' : '🎵 片段播放完畢！';
            renderAuxAudioButtons();
          }
        }, actualDur * 1000);
      };

      if (p && typeof p.then === 'function') {
        p.then(afterPlay).catch(() => {
          stopAudioOnly();
          showToast('⚠️ 請再點一次播放按鈕以解鎖手機音訊！');
          if (state.phase === 'playing') {
            state.phase = 'ready';
            render();
          }
        });
      } else {
        afterPlay();
      }
    };

    if (audio.src !== song.previewUrl) {
      audio.src = song.previewUrl;
      audio.load();
    }
    if (audio.readyState >= 1) {
      begin();
    } else {
      audio.onloadedmetadata = () => {
        audio.onloadedmetadata = null;
        begin();
      };
      audio.onerror = () => {
        audio.onerror = null;
        stopAudioOnly();
        showToast('音檔載入逾時，請確認網路或按「換一首」！');
        if (state.phase === 'playing') {
          state.phase = 'ready';
          render();
        }
      };
    }
  }

  function renderAuxAudioButtons() {
    const r = $('btn-chorus-replay');
    const v = $('btn-chorus-verify');
    if (r) r.textContent = state.playbackKind === 'replay' ? '⏹ 停止重聽' : '🔁 重聽剛剛副歌';
    if (v) v.textContent = state.playbackKind === 'verify' ? '⏹ 停止原曲對答案' : '🔊 從停歌處播原曲對答案！';
  }

  function applyJudgeResult(points, tier, msg, matchResult = null) {
    stopAllActivities();
    const player = state.players[state.activePlayerIdx] || state.players[0];
    player.score += points;
    const penalty = points === 0 ? CHORUS_PENALTIES[Math.floor(Math.random() * CHORUS_PENALTIES.length)] : null;
    state.lastJudge = { points, tier, msg, penalty, matchResult, playerName: player.name };
    state.phase = 'judged';

    if (points === 2) {
      soundFX.win();
      triggerConfetti(90);
    } else if (points === 1) {
      soundFX.ok();
    } else {
      soundFX.no();
    }
    render();
  }

  function advanceToNextSong() {
    state.songIdx = (state.songIdx + 1) % state.deck.length;
    if (state.room) {
      state.room.round += 1;
      renderRoomBar();
    }
    if (state.players.length > 1) {
      state.activePlayerIdx = (state.activePlayerIdx + 1) % state.players.length;
    }
    resetRoundState();
    render();
  }

  function openRankingModal() {
    soundFX.click();
    const sorted = [...state.players].sort((a, b) => b.score - a.score);
    const medals = ['🥇', '🥈', '🥉'];
    openActionModal(
      '🏆 副歌接唱王｜戰績排行榜',
      `
      <div class="result-roster">
        ${sorted
          .map(
            (p, idx) => `
          <div class="roster-row">
            <span>${medals[idx] || `#${idx + 1}`} ${escapeHtml(p.name)}</span>
            <strong style="color:var(--primary);font-size:1.1rem;">${p.score} 分</strong>
          </div>`
          )
          .join('')}
      </div>
      <button type="button" class="btn btn-outline btn-block" id="btn-chorus-reset-scores" style="margin-top:12px;">🔄 分數全部歸零重戰</button>
      `
    );
    $('btn-chorus-reset-scores')?.addEventListener('click', () => {
      soundFX.click();
      state.players.forEach((p) => (p.score = 0));
      render();
      showToast('已重置所有挑戰者分數！');
    });
  }

  function openCustomSongModal() {
    soundFX.click();
    const renderBody = () => {
      const customs = loadChorusCustomSongs();
      openActionModal(
        '🔍 線上搜歌加進《副歌接唱王》',
        `
        <form id="form-chorus-search" style="display:flex;gap:8px;margin-bottom:10px;">
          <input type="text" id="input-chorus-search" class="action-input" placeholder="輸入歌名或歌手（如：周杰倫 告白氣球）" />
          <button type="submit" class="btn btn-primary">${state.searchLoading ? '搜尋中…' : '搜尋'}</button>
        </form>
        <div id="chorus-search-results" style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">
          ${
            state.searchResults.length
              ? state.searchResults
                  .map(
                    (r, i) => `
              <div class="custom-word-item" style="flex-direction:column;align-items:stretch;gap:6px;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                  <span><strong>${escapeHtml(r.title)}</strong> <small style="color:var(--text-muted)">${escapeHtml(r.artist)} (${escapeHtml(r.year)})</small></span>
                  <button type="button" class="chip-btn accent-chip" data-pick-cs="${i}">➕ 選這首</button>
                </div>
              </div>`
                  )
                  .join('')
              : '<small style="color:var(--text-muted);">輸入關鍵字搜尋 Apple iTunes 官方 30 秒高音質原曲（零版權封鎖！）。</small>'
          }
        </div>
        <div id="chorus-picked-form" class="hidden" style="padding:10px;border-radius:12px;background:var(--surface-elevated);border:1.5px solid var(--border);margin-bottom:12px;"></div>
        <div style="border-top:1px dashed var(--border);padding-top:10px;">
          <strong style="display:block;margin-bottom:6px;">⭐ 我的專屬副歌題庫（${customs.length} 首）</strong>
          ${
            customs.length
              ? customs
                  .map(
                    (c, idx) => `
                <div class="custom-word-item">
                  <span><strong>${escapeHtml(c.title)}</strong> — <small>${escapeHtml(c.lyricAnswer)}</small></span>
                  <button type="button" class="text-btn danger-text" data-del-cs="${idx}">刪除</button>
                </div>`
                  )
                  .join('')
              : '<small style="color:var(--text-muted);">尚未自訂副歌題目，快搜尋一首你最愛的 KTV 神曲！</small>'
          }
        </div>
        `
      );

      $('form-chorus-search')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const q = $('input-chorus-search')?.value.trim();
        if (!q) return;
        state.searchLoading = true;
        renderBody();
        const res = await searchItunesJsonp(q, 5);
        state.searchLoading = false;
        state.searchResults = res;
        if (!res.length) showToast('找不到試聽結果，換個關鍵字試試！');
        renderBody();
      });

      document.querySelectorAll('[data-pick-cs]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = state.searchResults[Number(btn.dataset.pickCs)];
          if (!item) return;
          const wrap = $('chorus-picked-form');
          if (!wrap) return;
          wrap.classList.remove('hidden');
          wrap.innerHTML = `
            <strong style="display:block;margin-bottom:6px;">✅ 編輯《${escapeHtml(item.title)}》接唱歌詞</strong>
            <input type="text" id="cs-prompt" class="action-input" placeholder="前一句引導詞（選填）" style="margin-bottom:6px;width:100%;" />
            <input type="text" id="cs-answer" class="action-input" placeholder="必填：要接唱的正確歌詞" style="margin-bottom:8px;width:100%;" />
            <button type="button" class="btn btn-success-solid btn-block" id="btn-cs-save">💾 加入副歌接唱歌單</button>
          `;
          $('btn-cs-save')?.addEventListener('click', () => {
            const ans = $('cs-answer')?.value.trim();
            if (!ans) { showToast('請輸入要接唱的正確歌詞！'); return; }
            const next = loadChorusCustomSongs();
            next.unshift({
              id: 'cu_' + Date.now(),
              isChorusCustom: true,
              era: 'modern',
              eraLabel: '⭐ 我的加歌',
              title: item.title,
              artist: item.artist,
              year: item.year,
              previewUrl: item.previewUrl,
              artwork: item.artwork,
              lyricPrompt: $('cs-prompt')?.value.trim() || `播放《${item.title}》副歌停下後，接著唱！`,
              lyricAnswer: ans
            });
            saveChorusCustomSongs(next);
            soundFX.win();
            showToast(`已加入《${item.title}》到接唱歌單！`);
            rebuildDeck(state.room ? state.room.seed : null);
            render();
            renderBody();
          });
        });
      });

      document.querySelectorAll('[data-del-cs]').forEach((btn) => {
        btn.addEventListener('click', () => {
          soundFX.click();
          const next = loadChorusCustomSongs();
          next.splice(Number(btn.dataset.delCs), 1);
          saveChorusCustomSongs(next);
          rebuildDeck(state.room ? state.room.seed : null);
          render();
          renderBody();
        });
      });
    };
    renderBody();
  }

  function startVoiceRecognition() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      showToast('此瀏覽器不支援語音辨識，請改用下方文字輸入或切「裁判給分」！');
      return;
    }
    if (state.isListening) {
      stopSpeech();
      render();
      return;
    }
    stopAudioOnly();
    const rec = new SR();
    rec.lang = 'zh-TW';
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    state.recognition = rec;
    state.isListening = true;
    render();

    rec.onresult = (ev) => {
      let text = '';
      for (let i = 0; i < ev.results.length; i++) {
        text += ev.results[i][0].transcript;
      }
      state.guessInput = text;
      const inp = $('input-chorus-lyric');
      if (inp) inp.value = text;
    };
    rec.onerror = () => {
      stopSpeech();
      showToast('麥克風收音中斷，可直接打字送出驗證！');
      render();
    };
    rec.onend = () => {
      state.isListening = false;
      state.recognition = null;
      const btn = $('btn-chorus-mic');
      if (btn) btn.textContent = '🎙️ 語音收音接唱';
    };
    try {
      rec.start();
      showToast('🎙️ 開始收音！對著手機唱出下一句歌詞吧！');
    } catch {
      stopSpeech();
      showToast('無法啟動麥克風，請確認瀏覽器麥克風權限！');
      render();
    }
  }

  function render() {
    const stage = $('stage-chorus');
    if (!stage) return;
    const song = currentSong();
    const activePlayer = state.players[state.activePlayerIdx] || state.players[0];
    const hideSongTitle = state.blindMode && (state.phase === 'ready' || state.phase === 'playing');
    const customCount = loadChorusCustomSongs().length + loadCustomSongs().filter((s) => s.previewUrl && s.lyricAnswer).length;

    const cutDesc = state.cutSeconds > 0 ? `${state.cutSeconds} 秒` : '手動 DJ';
    const songTitleText = hideSongTitle ? '🙈 盲唱神秘曲目（停歌後揭曉！）' : `${song.artist}《${song.title}》`;
    const songMetaText = hideSongTitle ? '專心聽副歌旋律，準備接唱下一句！' : `${song.eraLabel || '精選金曲'}・${song.year}`;

    let centerStageHtml = '';
    if (state.phase === 'ready') {
      centerStageHtml = `
        <div class="chorus-stage-card ready">
          <div class="chorus-challenger-pill">🎤 本輪接唱挑戰者：<strong>${escapeHtml(activePlayer.name)}</strong></div>
          <div class="chorus-song-badge">${escapeHtml(songMetaText)}</div>
          <div class="chorus-song-title">${escapeHtml(songTitleText)}</div>
          <div class="chorus-counter">第 ${(state.songIdx % state.deck.length) + 1} / ${state.deck.length} 首・停歌設定：${escapeHtml(cutDesc)}</div>
          <div class="chorus-main-actions">
            <button type="button" class="btn btn-primary btn-lg btn-block" id="btn-chorus-start">
              ${state.cutSeconds > 0 ? `▶️ 播一小段副歌（${state.cutSeconds} 秒後驟停！）` : '▶️ 開始播副歌（手動 DJ 隨時切停！）'}
            </button>
            <button type="button" class="btn btn-outline btn-block" id="btn-chorus-skip-song">⏭️ 換一首歌（不扣分）</button>
          </div>
        </div>
      `;
    } else if (state.phase === 'playing') {
      centerStageHtml = `
        <div class="chorus-stage-card playing">
          <div class="chorus-challenger-pill">👂 專心聽！馬上輪到：<strong>${escapeHtml(activePlayer.name)}</strong></div>
          <div class="chorus-song-title">${escapeHtml(songTitleText)}</div>
          <div class="chorus-wave" aria-hidden="true">
            <span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span>
          </div>
          <div class="chorus-progress-track"><div class="chorus-progress-fill" id="chorus-progress-fill"></div></div>
          <div class="chorus-play-meta">
            <span id="chorus-play-status">🎶 副歌播放中…</span>
            <strong class="mono-accent" id="chorus-cut-countdown">${state.cutSeconds > 0 ? `${state.cutSeconds}.0 秒` : 'DJ 模式'}</strong>
          </div>
          <button type="button" class="btn btn-danger btn-lg btn-block" id="btn-chorus-cut-now" style="margin-top:12px;">
            ✋ 就在這停！換你接唱！
          </button>
        </div>
      `;
    } else if (state.phase === 'singing') {
      centerStageHtml = `
        <div class="chorus-stage-card singing">
          <div class="chorus-sing-banner">
            <span class="chorus-mic-bounce">🎤</span>
            <div>
              <strong>音樂驟停！換【${escapeHtml(activePlayer.name)}】接唱！</strong>
              <small>剛剛停在 ${state.stoppedAt.toFixed(1)} 秒・接唱下一句，唱對才得分！</small>
            </div>
          </div>

          <div class="chorus-song-title" style="font-size:1.15rem;margin-top:8px;">
            ${escapeHtml(song.artist)}《${escapeHtml(song.title)}》（${escapeHtml(song.year)}）
          </div>

          ${
            state.singLimit > 0
              ? `<div class="chorus-sing-timer-row">
                  <span>⏱️ 接唱倒數</span>
                  <strong class="chorus-clock ${state.singRemaining <= 5 ? 'urgent' : ''}" id="chorus-sing-clock">${Math.max(0, state.singRemaining)} 秒</strong>
                  <button type="button" class="chip-btn" id="btn-chorus-pause-timer">${state.singPaused ? '繼續' : '暫停'}</button>
                </div>`
              : `<div class="chorus-sing-timer-row"><span>⏱️ 接唱模式：<strong>不限時慢慢唱</strong></span></div>`
          }

          <div class="chorus-aux-grid">
            <button type="button" class="chip-btn" id="btn-chorus-replay">${state.playbackKind === 'replay' ? '⏹ 停止重聽' : '🔁 重聽剛剛副歌'}</button>
            <button type="button" class="chip-btn accent-chip" id="btn-chorus-verify">${state.playbackKind === 'verify' ? '⏹ 停止原曲對答案' : '🔊 從停歌處播原曲對答案！'}</button>
            <button type="button" class="chip-btn" id="btn-chorus-toggle-prompt">${state.promptShown ? '🙈 隱藏前一句' : '👀 偷看前一句引導詞'}</button>
            <button type="button" class="chip-btn" id="btn-chorus-toggle-answer">${state.answerShown ? '🙈 隱藏標準歌詞' : '🔐 展開標準歌詞（裁判用）'}</button>
          </div>

          ${state.promptShown ? `<div class="chorus-lyric-box prompt"><strong>前一句引導詞：</strong>${escapeHtml(song.lyricPrompt)}</div>` : ''}
          ${state.answerShown ? `<div class="chorus-lyric-box answer"><strong>✅ 標準接唱歌詞：</strong>${escapeHtml(song.lyricAnswer)}</div>` : ''}

          ${
            state.judgeMode === 'judge'
              ? `<div class="chorus-judge-panel">
                  <div class="chorus-judge-hint">👨‍⚖️ 唱對才有分數！請大家評分：</div>
                  <div class="chorus-judge-grid">
                    <button type="button" class="btn btn-success-solid" id="btn-chorus-perfect">🌟 完美唱對<br/><small>+2 分</small></button>
                    <button type="button" class="btn btn-warning-solid" id="btn-chorus-pass">✅ 大致唱對<br/><small>+1 分</small></button>
                    <button type="button" class="btn btn-danger" id="btn-chorus-fail">❌ 唱錯／忘詞<br/><small>0 分</small></button>
                  </div>
                </div>`
              : `<form class="chorus-auto-form" id="form-chorus-lyric">
                  <div class="chorus-judge-hint">🤖 電腦自動驗詞（命中率 ≥85% 完美 +2 分 / ≥60% 過關 +1 分）：</div>
                  <button type="button" class="btn btn-accent btn-block" id="btn-chorus-mic">${state.isListening ? '⏹ 停止收音（講完了！）' : '🎙️ 語音收音接唱'}</button>
                  <div style="display:flex;gap:8px;margin-top:8px;">
                    <input type="text" id="input-chorus-lyric" class="action-input" placeholder="或直接輸入接唱的歌詞…" value="${escapeHtml(state.guessInput)}" autocomplete="off" />
                    <button type="submit" class="btn btn-primary">驗收！</button>
                  </div>
                </form>`
          }
        </div>
      `;
    } else {
      // judged
      const j = state.lastJudge;
      const tierClass = j?.tier === 'perfect' ? 'perfect' : j?.tier === 'pass' ? 'pass' : 'fail';
      centerStageHtml = `
        <div class="chorus-stage-card judged ${tierClass}">
          <div class="chorus-result-banner ${tierClass}">
            <strong>${escapeHtml(j?.msg || '')}</strong>
            <span>${escapeHtml(j?.playerName || activePlayer.name)}：${j?.points > 0 ? `+${j.points} 分` : '0 分'}</span>
          </div>

          ${
            j?.matchResult
              ? `<div class="chorus-match-box">
                  <div>字詞命中率：<strong style="font-size:1.15rem;">${j.matchResult.percent}%</strong></div>
                  <div class="chorus-match-tiles">
                    ${j.matchResult.tiles.map((t) => `<span class="chorus-char-tile ${t.hit ? 'hit' : 'miss'}">${escapeHtml(t.ch)}</span>`).join('')}
                  </div>
                </div>`
              : ''
          }

          ${j?.penalty ? `<div class="chorus-penalty-box">🎲 <strong>零分小懲罰：</strong>${escapeHtml(j.penalty)}</div>` : ''}

          <div class="album-reveal-stage" style="margin-top:10px;">
            ${song.artwork ? `<img src="${escapeHtml(song.artwork)}" alt="${escapeHtml(song.title)}" class="album-reveal-cover" />` : '<div class="album-reveal-fallback">🎤</div>'}
            <div class="album-reveal-meta">
              <span class="badge-pill">${escapeHtml(song.eraLabel || '精選金曲')}</span>
              <strong>${escapeHtml(song.title)}</strong>
              <small>${escapeHtml(song.artist)}（${escapeHtml(song.year)}）</small>
            </div>
          </div>

          <div class="chorus-lyric-box prompt" style="margin-top:10px;"><strong>前一句：</strong>${escapeHtml(song.lyricPrompt)}</div>
          <div class="chorus-lyric-box answer"><strong>✅ 正解接唱：</strong>${escapeHtml(song.lyricAnswer)}</div>

          <div class="chorus-main-actions" style="margin-top:12px;">
            <button type="button" class="btn btn-accent btn-block" id="btn-chorus-play-full">
              ${state.playbackKind === 'full' ? '⏹ 停止大合唱' : '🔊 播原曲 30 秒全場大合唱'}
            </button>
            <button type="button" class="btn btn-primary btn-lg btn-block" id="btn-chorus-next">⏭️ 下一首（換下一位接唱）</button>
          </div>
        </div>
      `;
    }

    stage.innerHTML = `
      <!-- 挑戰者計分板 -->
      <div class="panel chorus-panel">
        <div class="panel-header" style="margin-bottom:8px;">
          <h3>👥 接唱挑戰者（點選誰來接唱）</h3>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="chip-btn" id="btn-chorus-add-player" ${state.players.length >= 8 ? 'disabled' : ''}>＋人</button>
            <button type="button" class="chip-btn" id="btn-chorus-rem-player" ${state.players.length <= 2 ? 'disabled' : ''}>－人</button>
            <button type="button" class="chip-btn accent-chip" id="btn-chorus-random-pick">🎲 抽接唱者</button>
            <button type="button" class="chip-btn" id="btn-chorus-ranking">🏆 排行</button>
          </div>
        </div>
        <div class="chorus-players-grid">
          ${state.players
            .map(
              (p, idx) => `
            <div class="chorus-player-card ${idx === state.activePlayerIdx ? 'active' : ''}" data-pick-player="${idx}">
              <div class="cp-top">
                <input type="text" value="${escapeHtml(p.name)}" data-pname="${idx}" maxlength="12" aria-label="挑戰者名稱" />
                ${idx === state.activePlayerIdx ? '<span class="cp-mic">🎤</span>' : ''}
              </div>
              <div class="cp-score">${p.score} 分</div>
            </div>`
            )
            .join('')}
        </div>
      </div>

      <!-- 主接唱舞台 -->
      ${centerStageHtml}

      <!-- 規則設定列 -->
      <div class="panel chorus-panel">
        <div class="panel-header" style="margin-bottom:8px;">
          <h3>⚙️ 歌單與驟停設定</h3>
          <button type="button" class="chip-btn accent-chip" id="btn-chorus-custom-song">🔍 線上搜歌加進歌單${customCount ? ` (${customCount})` : ''}</button>
        </div>
        <div class="chorus-setting-row">
          <span class="cs-label">🎵 歌單</span>
          <div class="cs-pills">
            <button type="button" class="chip-btn ${state.filter === 'all' ? 'accent-chip' : ''}" data-cfilter="all">⚖️ 全部金曲</button>
            <button type="button" class="chip-btn ${state.filter === 'classic' ? 'accent-chip' : ''}" data-cfilter="classic">📻 經典老歌</button>
            <button type="button" class="chip-btn ${state.filter === 'modern' ? 'accent-chip' : ''}" data-cfilter="modern">🔥 流行新歌</button>
            <button type="button" class="chip-btn ${state.filter === 'custom' ? 'accent-chip' : ''}" data-cfilter="custom">⭐ 我的加歌</button>
          </div>
        </div>
        <div class="chorus-setting-row">
          <span class="cs-label">✋ 停歌</span>
          <div class="cs-pills">
            <button type="button" class="chip-btn ${state.cutSeconds === 5 ? 'accent-chip' : ''}" data-ccut="5">🔥 5秒地獄</button>
            <button type="button" class="chip-btn ${state.cutSeconds === 8 ? 'accent-chip' : ''}" data-ccut="8">🎯 8秒標準</button>
            <button type="button" class="chip-btn ${state.cutSeconds === 12 ? 'accent-chip' : ''}" data-ccut="12">💛 12秒佛心</button>
            <button type="button" class="chip-btn ${state.cutSeconds === 0 ? 'accent-chip' : ''}" data-ccut="0">🎛️ 手動DJ切歌</button>
          </div>
        </div>
        <div class="chorus-setting-row">
          <span class="cs-label">⏱️ 接唱</span>
          <div class="cs-pills">
            <button type="button" class="chip-btn ${state.singLimit === 10 ? 'accent-chip' : ''}" data-climit="10">10 秒</button>
            <button type="button" class="chip-btn ${state.singLimit === 15 ? 'accent-chip' : ''}" data-climit="15">15 秒</button>
            <button type="button" class="chip-btn ${state.singLimit === 0 ? 'accent-chip' : ''}" data-climit="0">不限時</button>
          </div>
        </div>
        <div class="chorus-setting-row">
          <span class="cs-label">⚖️ 判定</span>
          <div class="cs-pills">
            <button type="button" class="chip-btn ${state.judgeMode === 'judge' ? 'accent-chip' : ''}" data-cjudge="judge">👨‍⚖️ 現場唱＋裁判給分</button>
            <button type="button" class="chip-btn ${state.judgeMode === 'auto' ? 'accent-chip' : ''}" data-cjudge="auto">🤖 電腦驗詞（語音／打字）</button>
          </div>
        </div>
        <label class="toggle-row" style="margin-top:6px;">
          <span>🙈 <strong>盲唱模式</strong>（停歌前隱藏歌名與歌手，更刺激！）</span>
          <input type="checkbox" id="chk-chorus-blind" ${state.blindMode ? 'checked' : ''} />
        </label>
      </div>
    `;

    bindEvents();
  }

  function bindEvents() {
    // 玩家卡片選取 & 改名
    document.querySelectorAll('[data-pick-player]').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.tagName === 'INPUT') return;
        soundFX.click();
        state.activePlayerIdx = Number(card.dataset.pickPlayer);
        render();
      });
    });
    document.querySelectorAll('[data-pname]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const idx = Number(inp.dataset.pname);
        state.players[idx].name = inp.value || `${idx + 1} 號挑戰者`;
      });
    });

    $('btn-chorus-add-player')?.addEventListener('click', () => {
      if (state.players.length >= 8) return;
      soundFX.click();
      state.players.push({ name: `${state.players.length + 1} 號挑戰者`, score: 0 });
      render();
    });
    $('btn-chorus-rem-player')?.addEventListener('click', () => {
      if (state.players.length <= 2) return;
      soundFX.click();
      state.players.pop();
      if (state.activePlayerIdx >= state.players.length) state.activePlayerIdx = state.players.length - 1;
      render();
    });
    $('btn-chorus-random-pick')?.addEventListener('click', () => {
      soundFX.click();
      const idx = Math.floor(Math.random() * state.players.length);
      state.activePlayerIdx = idx;
      showToast(`🎲 抽中【${state.players[idx].name}】上場接唱！`);
      render();
    });
    $('btn-chorus-ranking')?.addEventListener('click', openRankingModal);
    $('btn-chorus-custom-song')?.addEventListener('click', openCustomSongModal);

    // 設定切換
    document.querySelectorAll('[data-cfilter]').forEach((b) => {
      b.addEventListener('click', () => {
        soundFX.click();
        state.filter = b.dataset.cfilter;
        rebuildDeck(state.room ? state.room.seed : null);
        renderRoomBar();
        render();
      });
    });
    document.querySelectorAll('[data-ccut]').forEach((b) => {
      b.addEventListener('click', () => {
        soundFX.click();
        state.cutSeconds = Number(b.dataset.ccut);
        render();
      });
    });
    document.querySelectorAll('[data-climit]').forEach((b) => {
      b.addEventListener('click', () => {
        soundFX.click();
        state.singLimit = Number(b.dataset.climit);
        if (state.phase === 'singing') {
          state.singRemaining = state.singLimit;
          if (state.singLimit > 0) startSingCountdown();
          else clearSingTimer();
        }
        render();
      });
    });
    document.querySelectorAll('[data-cjudge]').forEach((b) => {
      b.addEventListener('click', () => {
        soundFX.click();
        state.judgeMode = b.dataset.cjudge;
        stopSpeech();
        render();
      });
    });
    $('chk-chorus-blind')?.addEventListener('change', (e) => {
      soundFX.click();
      state.blindMode = e.target.checked;
      render();
    });

    // 舞台按鈕
    $('btn-chorus-start')?.addEventListener('click', () => {
      state.phase = 'playing';
      state.stoppedAt = 0;
      render();
      playTrackSegment({
        startSec: 0,
        durationSec: state.cutSeconds,
        kind: 'snippet',
        onAutoEnd: () => triggerChorusCutOff(false)
      });
    });
    $('btn-chorus-skip-song')?.addEventListener('click', () => {
      soundFX.click();
      state.songIdx = (state.songIdx + 1) % state.deck.length;
      if (state.room) {
        state.room.round += 1;
        renderRoomBar();
      }
      resetRoundState();
      render();
    });
    $('btn-chorus-cut-now')?.addEventListener('click', () => triggerChorusCutOff(true));

    // singing 輔助按鈕
    $('btn-chorus-pause-timer')?.addEventListener('click', () => {
      soundFX.click();
      state.singPaused = !state.singPaused;
      render();
    });
    $('btn-chorus-replay')?.addEventListener('click', () => {
      soundFX.click();
      if (state.playbackKind === 'replay') {
        stopAudioOnly();
        renderAuxAudioButtons();
        return;
      }
      const dur = Math.max(2, state.stoppedAt || state.cutSeconds || 6);
      playTrackSegment({ startSec: 0, durationSec: dur, kind: 'replay' });
      renderAuxAudioButtons();
    });
    $('btn-chorus-verify')?.addEventListener('click', () => {
      soundFX.click();
      if (state.playbackKind === 'verify') {
        stopAudioOnly();
        renderAuxAudioButtons();
        return;
      }
      const resumeAt = Math.min(22, Math.max(0, state.stoppedAt || 0));
      playTrackSegment({ startSec: resumeAt, durationSec: 8, kind: 'verify' });
      renderAuxAudioButtons();
    });
    $('btn-chorus-toggle-prompt')?.addEventListener('click', () => {
      soundFX.click();
      state.promptShown = !state.promptShown;
      render();
    });
    $('btn-chorus-toggle-answer')?.addEventListener('click', () => {
      soundFX.click();
      state.answerShown = !state.answerShown;
      render();
    });

    // 判定模式 A：現場裁判
    $('btn-chorus-perfect')?.addEventListener('click', () => applyJudgeResult(2, 'perfect', '🌟 完美接唱！全場起立鼓掌！'));
    $('btn-chorus-pass')?.addEventListener('click', () => applyJudgeResult(1, 'pass', '✅ 唱對過關！節奏和詞都到位！'));
    $('btn-chorus-fail')?.addEventListener('click', () => applyJudgeResult(0, 'fail', '❌ 唱錯／忘詞囉！這題不得分'));

    // 判定模式 B：電腦自動驗詞
    $('btn-chorus-mic')?.addEventListener('click', startVoiceRecognition);
    $('input-chorus-lyric')?.addEventListener('input', (e) => {
      state.guessInput = e.target.value;
    });
    $('form-chorus-lyric')?.addEventListener('submit', (e) => {
      e.preventDefault();
      stopSpeech();
      const raw = ($('input-chorus-lyric')?.value ?? state.guessInput).trim();
      if (!raw) {
        showToast('請先用麥克風唱出來或輸入歌詞再按驗收！');
        return;
      }
      const song = currentSong();
      const match = evaluateLyricMatch(raw, song.lyricAnswer);
      const msg =
        match.tier === 'perfect'
          ? '🌟 神級接唱！歌詞命中率超高！'
          : match.tier === 'pass'
            ? '✅ 唱對過關！成功拿到分數！'
            : '❌ 差一點點！下次再把這段副歌練熟！';
      applyJudgeResult(match.points, match.tier, msg, match);
    });

    // judged 階段按鈕
    $('btn-chorus-play-full')?.addEventListener('click', () => {
      soundFX.click();
      if (state.playbackKind === 'full') {
        stopAudioOnly();
        const btn = $('btn-chorus-play-full');
        if (btn) btn.textContent = '🔊 播原曲 30 秒全場大合唱';
        return;
      }
      playTrackSegment({
        startSec: 0,
        durationSec: 30,
        kind: 'full',
        onAutoEnd: () => {
          stopAudioOnly();
          const btn = $('btn-chorus-play-full');
          if (btn) btn.textContent = '🔊 播原曲 30 秒全場大合唱';
        }
      });
      const btn = $('btn-chorus-play-full');
      if (btn) btn.textContent = '⏹ 停止大合唱';
    });
    $('btn-chorus-next')?.addEventListener('click', () => {
      soundFX.click();
      advanceToNextSong();
    });
  }

  // 初始化
  rebuildDeck(null);
  renderRoomBar();
  render();

  return {
    stopAllActivities,
    joinPartyRoom(decoded, roundNum = 1) {
      state.room = {
        code: decoded.code,
        playerCount: decoded.playerCount || state.players.length,
        seed: decoded.seed,
        round: roundNum
      };
      rebuildDeck(decoded.seed);
      state.songIdx = (roundNum - 1) % state.deck.length;
      resetRoundState();
      renderRoomBar();
      render();
    }
  };
}
