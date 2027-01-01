/**
 * 派對遊戲盒 v4.3 — 第 26 款遊戲：🎤 副歌接唱王
 * - 內建 59 首零版權封鎖 Apple iTunes 30 秒高音質原曲（51 首共用金曲 ＋ 8 首 KTV 必唱副歌神曲）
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
    previewStartSec: 0,
    previewCutSec: 16.3,
    lyricPrompt: '離別了才覺得刻骨銘心，為什麼沒有發現，遇見了你，是生命最好的事情',
    lyricAnswer: '也許當時忙著微笑和哭泣，忙著追逐天空中的流星',
    fullChorus: '離別了才覺得刻骨銘心，為什麼沒有發現遇見了你，是生命最好的事情；也許當時忙著微笑和哭泣，忙著追逐天空中的流星'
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
    previewStartSec: 14.8,
    previewCutSec: 21.7,
    lyricPrompt: '十年之前，我不認識你，你不屬於我',
    lyricAnswer: '我們還是一樣，陪在一個陌生人左右',
    fullChorus: '懷抱既然不能逗留，何不在離開的時候，一邊享受一邊淚流；十年之前我不認識你，你不屬於我，我們還是一樣陪在一個陌生人左右'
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
    previewStartSec: 0,
    previewCutSec: 14.1,
    lyricPrompt: '突然好想你，你會在哪裡，過得快樂或委屈',
    lyricAnswer: '突然好想你，突然鋒利的回憶，突然模糊的眼睛',
    fullChorus: '突然好想你，你會在哪裡，過得快樂或委屈；突然好想你，突然鋒利的回憶，突然模糊的眼睛'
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
    previewStartSec: 0,
    previewCutSec: 14.2,
    lyricPrompt: '你累積給的傷害，我是真的很難釋懷，終於看開愛回不來，而你總是太晚明白',
    lyricAnswer: '最後才把話說開，哭著求我留下來',
    fullChorus: '終於看開愛回不來，而你總是太晚明白，最後才把話說開，哭著求我留下來；終於看開愛回不來，我們面前太多阻礙'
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
    previewStartSec: 0,
    previewCutSec: 14.1,
    lyricPrompt: '無論結局是喜是悲，走過千山萬水，在我心裡你永遠是那麼美',
    lyricAnswer: '既然愛了，就不後悔，再多的苦我也願意背',
    fullChorus: '無論結局是喜是悲，走過千山萬水，在我心裡你永遠是那麼美；既然愛了就不後悔，再多的苦我也願意背'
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
    previewStartSec: 0,
    previewCutSec: 11.4,
    lyricPrompt: '吹著前奏望著天空，我想起花瓣試著掉落',
    lyricAnswer: '為你翹課的那一天，花落的那一天，教室的那一間，我怎麼看不見',
    fullChorus: '吹著前奏望著天空，我想起花瓣試著掉落；為你翹課的那一天，花落的那一天，教室的那一間我怎麼看不見，消失的下雨天，我好想再淋一遍'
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
    previewStartSec: 0,
    previewCutSec: 8.3,
    lyricPrompt: '修煉愛情的心酸，學會放好以前的渴望',
    lyricAnswer: '我們那些信仰，要忘記多難',
    fullChorus: '修煉愛情的心酸，學會放好以前的渴望，我們那些信仰要忘記多難；遠距離的欣賞，近距離的迷惘，誰說太陽會找到月亮'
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
    previewStartSec: 0,
    previewCutSec: 12.8,
    lyricPrompt: '給我一輩子的驕傲，原來你什麼都不想要',
    lyricAnswer: '我不要你的呵護，你的玫瑰，只要你好好久久愛我一遍',
    fullChorus: '原來你什麼都不想要，我不要你的呵護你的玫瑰，只要你好好久久愛我一遍，就算虛榮也好，貪心也好'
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
  const { showToast, openQrModal, openActionModal, closeActionModal, triggerConfetti } = hostApi;

  const state = {
    room: null,
    filter: 'all', // all | classic | modern | custom
    cutSeconds: 'smart', // 'smart' (精準卡點) | 5 | 8 | 12 | 0 (手動 DJ 切歌)
    singLimit: 15, // 10 | 15 | 0 (0 = 不限時)
    judgeMode: 'both', // both (語音／打字＋裁判雙模式) | auto | judge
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
    playSeq: 0,
    stopTimer: null,
    progressTimer: null,
    unmuteTimer: null,
    singTimer: null,
    recognition: null,
    sessionLocalSongs: [],
    modalTab: 'search', // search | manual | manage
    manageQuery: '',
    previewAudio: null,
    previewPlayingUrl: '',
    searchResults: [],
    searchLoading: false,
    manualFileUrl: '',
    manualFileName: '',
    manualSaving: false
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
    clearTimeout(state.unmuteTimer);
    state.unmuteTimer = null;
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
    state.playSeq += 1;
    clearAudioTimers();
    if (state.audioEl) {
      try { state.audioEl.pause(); } catch {}
      state.audioEl.muted = false;
      state.audioEl.onloadedmetadata = null;
      state.audioEl.onerror = null;
      state.audioEl.onended = null;
      state.audioEl.onseeked = null;
    }
    state.playbackKind = null;
    soundFX.setVideoDucking(false);
  }

  function stopModalPreview() {
    if (state.previewAudio) {
      try { state.previewAudio.pause(); } catch {}
      state.previewAudio = null;
    }
    state.previewPlayingUrl = '';
  }

  function toggleModalPreview(url, startSec = 0) {
    if (!url) {
      showToast('這首歌目前沒有音檔可以試聽喔！');
      return;
    }
    if (state.previewPlayingUrl === url) {
      stopModalPreview();
      return;
    }
    stopAudioOnly();
    stopModalPreview();
    soundFX.setVideoDucking(true);
    const a = new Audio(url);
    a.playsInline = true;
    state.previewAudio = a;
    state.previewPlayingUrl = url;
    a.addEventListener('loadedmetadata', () => {
      const safeStart = Math.max(0, Number(startSec) || 0);
      if (safeStart > 0 && Number.isFinite(a.duration) && safeStart < a.duration - 1) {
        try { a.currentTime = safeStart; } catch {}
      }
    });
    a.addEventListener('ended', () => {
      stopModalPreview();
      soundFX.setVideoDucking(false);
    });
    a.play().catch(() => {
      stopModalPreview();
      soundFX.setVideoDucking(false);
      showToast('無法試聽此音檔，請確認網路或音檔格式！');
    });
  }

  function stopAllActivities() {
    stopAudioOnly();
    stopModalPreview();
    clearSingTimer();
    stopSpeech();
  }

  function getAllChorusSongs() {
    const sharedCustom = loadCustomSongs()
      .filter((s) => s.previewUrl)
      .map((s) => ({
        ...s,
        startSec: Number(s.startSec) || 0,
        lyricAnswer: s.lyricAnswer || '（自訂歌曲未填標準歌詞，請以原曲對答案或裁判自由判定！）'
      }));
    const chorusCustom = loadChorusCustomSongs();
    const base = [...CHORUS_EXTRA_SONGS, ...BUILTIN_SONGS.filter((s) => s.previewUrl && s.lyricAnswer)];
    return [...state.sessionLocalSongs, ...chorusCustom, ...sharedCustom, ...base];
  }

  function getCustomSongCount() {
    return (
      state.sessionLocalSongs.length +
      loadChorusCustomSongs().length +
      loadCustomSongs().filter((s) => s.previewUrl).length
    );
  }

  function getFilteredPool() {
    const all = getAllChorusSongs();
    if (state.filter === 'classic') return all.filter((s) => s.era === 'classic');
    if (state.filter === 'modern') return all.filter((s) => s.era !== 'classic');
    if (state.filter === 'custom') return all.filter((s) => s.isChorusCustom || s.isCustom || s.isLocalFile);
    return all;
  }

  function jumpToSongById(songId) {
    const all = getAllChorusSongs();
    const target = all.find((s) => s.id === songId);
    if (!target) return;
    let idx = state.deck.findIndex((s) => s.id === songId);
    if (idx < 0) {
      state.deck.unshift(target);
      idx = 0;
    }
    state.songIdx = idx;
    stopModalPreview();
    resetRoundState();
    closeActionModal?.();
    renderRoomBar();
    render();
    showToast(`🎤 已點播《${target.title}》，按開始播放吧！`);
  }

  function rebuildDeck(seedOverride = null) {
    let pool = getFilteredPool();
    if (!pool.length) {
      if (state.filter === 'custom') showToast('尚未加歌，先顯示全部內建金曲！');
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
          <button type="button" class="chip-btn" id="btn-chorus-bar-add">➕ 自己加歌／點歌</button>
          <button type="button" class="chip-btn accent-chip" id="btn-chorus-create-room">🌐 開房產生 QR／代碼</button>
        </div>
      `;
      $('btn-chorus-bar-add')?.addEventListener('click', () => openCustomSongModal('search'));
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
          <button type="button" class="chip-btn" id="btn-chorus-bar-add">➕ 加歌／點歌</button>
          <button type="button" class="chip-btn" id="btn-chorus-room-prev">◀ 上一首</button>
          <button type="button" class="chip-btn" id="btn-chorus-room-next">下一首 ▶</button>
          <button type="button" class="chip-btn accent-chip" id="btn-chorus-room-qr">📲 QR／代碼</button>
          <button type="button" class="chip-btn" id="btn-chorus-room-exit">退出房間</button>
        </div>
      `;
      $('btn-chorus-bar-add')?.addEventListener('click', () => openCustomSongModal('search'));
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

  function getSongStartSec(song) {
    if (!song) return 0;
    if (Number.isFinite(Number(song.previewStartSec))) return Math.max(0, Number(song.previewStartSec));
    if (Number.isFinite(Number(song.startSec))) return Math.max(0, Number(song.startSec));
    return 0;
  }

  function getSongCutInfo(song) {
    const startSec = getSongStartSec(song);
    if (state.cutSeconds === 'smart') {
      const cutSec = Number(song?.previewCutSec);
      if (Number.isFinite(cutSec) && cutSec > startSec + 1.5) {
        return { startSec, endSec: cutSec, durationSec: cutSec - startSec, isSmart: true };
      }
      return { startSec, endSec: null, durationSec: 8, isSmart: false };
    }
    const fixed = Number(state.cutSeconds) || 0;
    return {
      startSec,
      endSec: fixed > 0 ? startSec + fixed : null,
      durationSec: fixed,
      isSmart: false
    };
  }

  function triggerChorusCutOff(manual = false, exactStopSec = null) {
    const song = currentSong();
    const audio = state.audioEl;
    if (Number.isFinite(exactStopSec) && exactStopSec > 0) {
      state.stoppedAt = exactStopSec;
    } else if (audio && Number.isFinite(audio.currentTime) && audio.currentTime > 0.2) {
      state.stoppedAt = audio.currentTime;
    } else if (!state.stoppedAt) {
      const info = getSongCutInfo(song);
      state.stoppedAt = info.endSec ?? (info.startSec + (info.durationSec > 0 ? info.durationSec : 5));
    }
    stopAudioOnly();
    soundFX.timeUp();
    state.phase = 'singing';
    state.promptShown = false;
    state.answerShown = false;
    render();
    startSingCountdown();
    requestAnimationFrame(() => {
      document.querySelector('#stage-chorus .chorus-stage-card')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    showToast(manual ? '✋ 手動切歌！換你接唱下一句！' : '🎯 唱完這句驟停！換你接唱下一句！');
  }

  function playTrackSegment({ startSec = 0, endSec = null, durationSec = 8, kind = 'snippet', onAutoEnd = null }) {
    const song = currentSong();
    if (!song?.previewUrl) {
      // 自訂純清唱／外接藍牙音響歌曲：直接切換到接唱倒數階段
      stopAudioOnly();
      state.stoppedAt = getSongStartSec(song);
      state.phase = 'singing';
      state.promptShown = false;
      state.answerShown = false;
      render();
      startSingCountdown();
      requestAnimationFrame(() => {
        document.querySelector('#stage-chorus .chorus-stage-card')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
      showToast('🎤 本曲為外接音響／純清唱模式，直接開始接唱倒數！');
      return;
    }
    stopAudioOnly();
    stopModalPreview();
    soundFX.unlock();
    soundFX.setVideoDucking(true);
    state.playbackKind = kind;
    const mySeq = state.playSeq;

    const audio = ensureAudio();
    audio.loop = false;
    const reqStart = Math.max(0, Number(startSec) || 0);
    const sameSrc = audio.src === song.previewUrl && audio.readyState >= 1;

    const statusEl = $('chorus-play-status');
    if (statusEl) statusEl.textContent = '⏳ 正在載入高音質副歌原曲…';

    let began = false;
    let finished = false;
    let targetEnd = 29.9;

    const finishAtTarget = (useExactTarget = true) => {
      if (finished || mySeq !== state.playSeq) return;
      finished = true;
      const stopPos = useExactTarget ? targetEnd : (audio.currentTime || targetEnd);
      if (onAutoEnd) {
        onAutoEnd(stopPos);
      } else {
        stopAudioOnly();
        const st = $('chorus-play-status');
        if (st) st.textContent = kind === 'verify' ? '✅ 原曲對答案完畢！快給分吧！' : '🎵 片段播放完畢！';
        renderAuxAudioButtons();
      }
    };

    const beginMonitor = () => {
      if (began || mySeq !== state.playSeq) return;
      began = true;

      const totalDur = Number.isFinite(audio.duration) && audio.duration > 1 ? audio.duration : 29.9;
      const safeStart = Math.max(0, Math.min(Math.max(0, totalDur - 1.0), reqStart));
      const hasFiniteTarget = Number.isFinite(endSec) && endSec > safeStart;
      const isManualUnlimited = !hasFiniteTarget && (!Number.isFinite(durationSec) || durationSec <= 0);
      targetEnd = isManualUnlimited
        ? totalDur
        : hasFiniteTarget
          ? Math.min(totalDur, Number(endSec))
          : Math.min(totalDur, safeStart + Number(durationSec));
      const actualDur = Math.max(1.0, targetEnd - safeStart);

      const unmuteAudio = () => {
        if (mySeq !== state.playSeq) return;
        clearTimeout(state.unmuteTimer);
        state.unmuteTimer = null;
        audio.muted = false;
        audio.onseeked = null;
      };

      if (safeStart > 0 && Math.abs((audio.currentTime || 0) - safeStart) > 0.25) {
        audio.onseeked = unmuteAudio;
        try { audio.currentTime = safeStart; } catch { unmuteAudio(); }
        state.unmuteTimer = setTimeout(unmuteAudio, 150);
      } else {
        unmuteAudio();
      }

      const barEl = $('chorus-progress-fill');
      const cdEl = $('chorus-cut-countdown');
      if (statusEl) {
        if (kind === 'snippet') {
          statusEl.textContent = isManualUnlimited
            ? '🎛️ 手動 DJ 播放中！覺得抓到點就按「就在這停！」'
            : state.cutSeconds === 'smart'
              ? `🎯 精準卡點播放中！唱完這句（${actualDur.toFixed(1)} 秒）自動驟停…`
              : `🎶 副歌播放中！${actualDur.toFixed(1)} 秒後突然停歌…`;
        } else if (kind === 'replay') {
          statusEl.textContent = '🔁 重聽剛剛播放的副歌片段…';
        } else if (kind === 'verify') {
          statusEl.textContent = '🔊 從停歌處續播原曲對答案中…';
        } else {
          statusEl.textContent = '🎉 播放完整 30 秒高潮大合唱！';
        }
      }

      const startWallTs = Date.now();
      audio.onended = () => {
        if (mySeq === state.playSeq) finishAtTarget(false);
      };

      // 核心升級：以真實 audio.currentTime 每 35ms 監測精準停歌（加上 seeking 與啟動緩衝保護，避免重聽瞬間誤切！）
      state.progressTimer = setInterval(() => {
        if (finished || mySeq !== state.playSeq || state.audioEl !== audio) return;
        if (audio.ended) {
          finishAtTarget(false);
          return;
        }
        if (audio.seeking) return;

        const cur = Number.isFinite(audio.currentTime) ? audio.currentTime : safeStart;
        const justStarted = Date.now() - startWallTs < 250;
        const inExpectedWindow = cur >= safeStart - 0.5 && cur < targetEnd - 0.2;
        if (justStarted && !inExpectedWindow) return;

        const elapsed = Math.max(0, cur - safeStart);
        const pct = Math.min(100, (elapsed / actualDur) * 100);
        if (barEl) barEl.style.width = `${pct}%`;
        if (cdEl) {
          cdEl.textContent = isManualUnlimited
            ? `${elapsed.toFixed(1)} 秒`
            : `${Math.max(0, targetEnd - cur).toFixed(1)} 秒`;
        }
        if (!isManualUnlimited && cur >= targetEnd - 0.03) {
          finishAtTarget(true);
        }
      }, 35);

      // 防卡死安全逾時（寬鬆緩衝 15 秒）
      state.stopTimer = setTimeout(() => {
        if (mySeq === state.playSeq) finishAtTarget(false);
      }, (actualDur + 15) * 1000);
    };

    const handlePlayError = () => {
      if (mySeq !== state.playSeq) return;
      stopAudioOnly();
      showToast('⚠️ 請再點一次播放按鈕以解鎖手機音訊！');
      if (state.phase === 'playing') {
        state.phase = 'ready';
        render();
      }
    };

    audio.onerror = () => {
      if (mySeq !== state.playSeq) return;
      stopAudioOnly();
      showToast('音檔載入逾時，請確認網路或按「換一首」！');
      if (state.phase === 'playing') {
        state.phase = 'ready';
        render();
      }
    };

    // 同步使用者手勢內呼叫 play() 解鎖行動裝置／瀏覽器音訊授權
    if (sameSrc) {
      audio.muted = false;
      try { audio.currentTime = Math.max(0, Math.min(Math.max(0, (audio.duration || 29.9) - 1.0), reqStart)); } catch {}
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (mySeq === state.playSeq) beginMonitor();
        }).catch(handlePlayError);
      } else {
        beginMonitor();
      }
    } else {
      audio.muted = reqStart > 0;
      audio.src = song.previewUrl;
      audio.load();
      audio.onloadedmetadata = () => {
        audio.onloadedmetadata = null;
        if (mySeq !== state.playSeq) return;
        beginMonitor();
      };
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (mySeq !== state.playSeq) return;
          if (audio.readyState >= 1) beginMonitor();
        }).catch(handlePlayError);
      }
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

  function openCustomSongModal(initialTab = 'search') {
    soundFX.click();
    stopAudioOnly();
    if (typeof initialTab === 'string') state.modalTab = initialTab;

    const renderBody = () => {
      const allSongs = getAllChorusSongs();
      const filteredManage = allSongs.filter((s) => {
        const q = state.manageQuery.trim().toLowerCase();
        if (!q) return true;
        return `${s.title} ${s.artist} ${s.eraLabel || ''}`.toLowerCase().includes(q);
      });

      let tabBody = '';
      if (state.modalTab === 'search') {
        tabBody = `
          <form id="form-chorus-search" style="display:flex;gap:8px;margin-bottom:10px;">
            <input type="text" id="input-chorus-search" class="action-input" placeholder="搜尋歌名或歌手（如：周杰倫 告白氣球）" />
            <button type="submit" class="btn btn-primary">${state.searchLoading ? '搜尋中…' : '搜尋'}</button>
          </form>
          <div id="chorus-search-results" style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">
            ${
              state.searchResults.length
                ? state.searchResults
                    .map(
                      (r, i) => `
                <div class="custom-word-item" style="gap:8px;">
                  <div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
                    ${r.artwork ? `<img src="${escapeHtml(r.artwork)}" alt="" style="width:40px;height:40px;border-radius:8px;flex-shrink:0;" />` : ''}
                    <div style="min-width:0;">
                      <strong style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(r.title)}</strong>
                      <small style="color:var(--text-muted)">${escapeHtml(r.artist)} (${escapeHtml(r.year)})</small>
                    </div>
                  </div>
                  <div style="display:flex;gap:6px;flex-shrink:0;">
                    <button type="button" class="chip-btn" data-prev-cs="${i}">${state.previewPlayingUrl === r.previewUrl ? '⏹ 停' : '🔊 試聽'}</button>
                    <button type="button" class="chip-btn accent-chip" data-pick-cs="${i}">➕ 加入</button>
                  </div>
                </div>`
                    )
                    .join('')
                : '<small style="color:var(--text-muted);">輸入關鍵字搜尋 Apple iTunes 官方 30 秒高音質原曲（零版權封鎖，可先試聽再加入！）。</small>'
            }
          </div>
          <div id="chorus-picked-form" class="hidden" style="padding:12px;border-radius:12px;background:var(--surface-elevated);border:1.5px solid var(--border);"></div>
        `;
      } else if (state.modalTab === 'manual') {
        tabBody = `
          <form id="form-chorus-manual" style="display:flex;flex-direction:column;gap:8px;">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <div>
                <label style="font-size:0.8rem;font-weight:800;display:block;margin-bottom:3px;">🎵 歌名（必填）</label>
                <input type="text" id="cs-m-title" class="action-input" placeholder="例如：紅豆" required style="width:100%;" />
              </div>
              <div>
                <label style="font-size:0.8rem;font-weight:800;display:block;margin-bottom:3px;">🎤 歌手（選填）</label>
                <input type="text" id="cs-m-artist" class="action-input" placeholder="例如：王菲" style="width:100%;" />
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <div>
                <label style="font-size:0.8rem;font-weight:800;display:block;margin-bottom:3px;">🏷️ 分類</label>
                <select id="cs-m-era" class="action-input" style="width:100%;">
                  <option value="modern">🔥 流行新歌</option>
                  <option value="classic">📻 經典老歌</option>
                </select>
              </div>
              <div>
                <label style="font-size:0.8rem;font-weight:800;display:block;margin-bottom:3px;">⏩ 副歌起播秒數</label>
                <input type="number" id="cs-m-start" class="action-input" value="0" min="0" max="600" placeholder="如 45" style="width:100%;" />
              </div>
            </div>
            <div style="padding:10px;border-radius:10px;background:var(--surface-elevated);border:1.5px dashed var(--border);">
              <label style="font-size:0.82rem;font-weight:800;display:block;margin-bottom:4px;">📁 上傳本機音檔（MP3 / M4A / WAV / OGG，免網路直接播！）</label>
              <input type="file" id="cs-manual-file" accept="audio/*" style="width:100%;font-size:0.85rem;" />
              ${
                state.manualFileName
                  ? `<div style="display:flex;align-items:center;justify-content:space-between;margin-top:6px;gap:8px;">
                      <small style="color:var(--success);font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">✅ 已選擇：${escapeHtml(state.manualFileName)}</small>
                      <button type="button" class="chip-btn" id="btn-cs-manual-prev">${state.previewPlayingUrl === state.manualFileUrl ? '⏹ 停' : '🔊 試聽確認'}</button>
                    </div>`
                  : '<small style="color:var(--text-muted);display:block;margin-top:4px;">提示：上傳完整 MP3 後可填「副歌起播秒數」（如 45 秒）直跳副歌！本機檔案僅保留於本次開啟期間。</small>'
              }
            </div>
            <div>
              <label style="font-size:0.8rem;font-weight:800;display:block;margin-bottom:3px;">🔗 或貼上音檔網址／YouTube 連結（選填）</label>
              <input type="text" id="cs-m-url" class="action-input" placeholder="留空會自動嘗試幫你配對 Apple iTunes 原曲" style="width:100%;" />
            </div>
            <div>
              <label style="font-size:0.8rem;font-weight:800;display:block;margin-bottom:3px;">👀 前一句引導詞（選填）</label>
              <input type="text" id="cs-m-prompt" class="action-input" placeholder="例如：還沒好好的感受，雪花綻放的氣候……" style="width:100%;" />
            </div>
            <div>
              <label style="font-size:0.8rem;font-weight:800;display:block;margin-bottom:3px;">✅ 要接唱的正確歌詞（選填，電腦自動驗詞用）</label>
              <input type="text" id="cs-m-answer" class="action-input" placeholder="留空也能玩！直接播原曲對答案或裁判給分" style="width:100%;" />
            </div>
            <label class="toggle-row" style="margin:2px 0;">
              <span>🚀 <strong>加入後立刻切這首開唱</strong></span>
              <input type="checkbox" id="cs-m-playnow" checked />
            </label>
            <button type="submit" class="btn btn-success-solid btn-lg btn-block" ${state.manualSaving ? 'disabled' : ''}>
              ${state.manualSaving ? '⏳ 處理音檔中…' : '💾 新增這首歌到歌單'}
            </button>
          </form>
        `;
      } else {
        tabBody = `
          <input type="text" id="cs-manage-query" class="action-input" value="${escapeHtml(state.manageQuery)}" placeholder="🔎 快速篩選歌名或歌手…" style="width:100%;margin-bottom:10px;" />
          <div class="custom-words-list" style="max-height:46dvh;overflow-y:auto;">
            ${
              filteredManage.length
                ? filteredManage
                    .map(
                      (s) => `
                  <div class="custom-word-item" style="gap:8px;">
                    <div style="min-width:0;flex:1;">
                      <strong style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(s.title)}</strong>
                      <small style="color:var(--text-muted)">${escapeHtml(s.artist)}・${escapeHtml(s.eraLabel || '精選金曲')}${s.startSec ? `・${s.startSec}s 起播` : ''}</small>
                    </div>
                    <div style="display:flex;gap:6px;flex-shrink:0;">
                      <button type="button" class="chip-btn accent-chip" data-jump-cs="${escapeHtml(s.id)}">🎤 馬上唱這首</button>
                      ${
                        s.isLocalFile || s.isChorusCustom
                          ? `<button type="button" class="text-btn danger-text" data-del-cs-id="${escapeHtml(s.id)}">🗑️ 刪除</button>`
                          : ''
                      }
                    </div>
                  </div>`
                    )
                    .join('')
                : '<small style="color:var(--text-muted);">找不到符合的歌曲喔！</small>'
            }
          </div>
        `;
      }

      openActionModal(
        '🎶 自己添加歌曲＆點歌',
        `
        <div class="segmented" style="margin-bottom:12px;">
          <button type="button" class="${state.modalTab === 'search' ? 'active' : ''}" data-cmtab="search">🔍 線上搜歌加歌</button>
          <button type="button" class="${state.modalTab === 'manual' ? 'active' : ''}" data-cmtab="manual">📁 手動加歌／上傳</button>
          <button type="button" class="${state.modalTab === 'manage' ? 'active' : ''}" data-cmtab="manage">📋 全部歌單點歌</button>
        </div>
        ${tabBody}
        `
      );

      document.querySelectorAll('[data-cmtab]').forEach((b) => {
        b.addEventListener('click', () => {
          soundFX.click();
          stopModalPreview();
          state.modalTab = b.dataset.cmtab;
          renderBody();
        });
      });

      // Tab 1: 線上搜歌
      $('form-chorus-search')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const q = $('input-chorus-search')?.value.trim();
        if (!q) return;
        stopModalPreview();
        state.searchLoading = true;
        renderBody();
        const res = await searchItunesJsonp(q, 6);
        state.searchLoading = false;
        state.searchResults = res;
        if (!res.length) showToast('找不到試聽結果，換個關鍵字試試！');
        renderBody();
      });

      document.querySelectorAll('[data-prev-cs]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = state.searchResults[Number(btn.dataset.prevCs)];
          if (!item) return;
          toggleModalPreview(item.previewUrl, 0);
          renderBody();
        });
      });

      document.querySelectorAll('[data-pick-cs]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = state.searchResults[Number(btn.dataset.pickCs)];
          if (!item) return;
          const wrap = $('chorus-picked-form');
          if (!wrap) return;
          wrap.classList.remove('hidden');
          wrap.innerHTML = `
            <strong style="display:block;margin-bottom:6px;">✅ 加入《${escapeHtml(item.title)}》設定</strong>
            <div style="margin-bottom:6px;">
              <label style="font-size:0.78rem;font-weight:800;">⏩ 起播秒數（預設 0）</label>
              <input type="number" id="cs-start" class="action-input" value="0" min="0" max="25" style="width:100%;margin-top:2px;" />
            </div>
            <input type="text" id="cs-prompt" class="action-input" placeholder="前一句引導詞（選填）" style="margin-bottom:6px;width:100%;" />
            <input type="text" id="cs-answer" class="action-input" placeholder="接唱正確歌詞（選填，留空也能現場唱＋對原曲）" style="margin-bottom:6px;width:100%;" />
            <label class="toggle-row" style="margin-bottom:8px;">
              <span>🚀 <strong>加入後立刻切這首開唱</strong></span>
              <input type="checkbox" id="cs-playnow" checked />
            </label>
            <button type="button" class="btn btn-success-solid btn-block" id="btn-cs-save">💾 加入副歌接唱歌單</button>
          `;
          $('btn-cs-save')?.addEventListener('click', () => {
            const playNow = Boolean($('cs-playnow')?.checked);
            const newId = 'cu_' + Date.now();
            const newSong = {
              id: newId,
              isChorusCustom: true,
              era: (parseInt(item.year, 10) || 2020) < 2012 ? 'classic' : 'modern',
              eraLabel: '⭐ 我的加歌',
              title: item.title,
              artist: item.artist,
              year: item.year,
              startSec: Math.max(0, Number($('cs-start')?.value) || 0),
              previewUrl: item.previewUrl,
              artwork: item.artwork,
              lyricPrompt: $('cs-prompt')?.value.trim() || `播放《${item.title}》副歌停下後，接著唱！`,
              lyricAnswer: $('cs-answer')?.value.trim() || '（自訂歌曲未填標準歌詞，請以原曲對答案或裁判自由判定！）'
            };
            const next = loadChorusCustomSongs();
            next.unshift(newSong);
            saveChorusCustomSongs(next);
            soundFX.win();
            rebuildDeck(state.room ? state.room.seed : null);
            if (playNow) {
              jumpToSongById(newId);
            } else {
              showToast(`已加入《${item.title}》到接唱歌單！`);
              renderRoomBar();
              render();
              renderBody();
            }
          });
        });
      });

      // Tab 2: 手動加歌／上傳本機音檔
      $('cs-manual-file')?.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const prevTitle = $('cs-m-title')?.value || '';
        const prevArtist = $('cs-m-artist')?.value || '';
        const prevStart = $('cs-m-start')?.value || '0';
        const prevEra = $('cs-m-era')?.value || 'modern';
        const prevPrompt = $('cs-m-prompt')?.value || '';
        const prevAnswer = $('cs-m-answer')?.value || '';
        stopModalPreview();
        state.manualFileUrl = URL.createObjectURL(file);
        state.manualFileName = file.name;
        renderBody();
        if ($('cs-m-title')) $('cs-m-title').value = prevTitle || file.name.replace(/\.[^.]+$/, '');
        if ($('cs-m-artist')) $('cs-m-artist').value = prevArtist;
        if ($('cs-m-start')) $('cs-m-start').value = prevStart;
        if ($('cs-m-era')) $('cs-m-era').value = prevEra;
        if ($('cs-m-prompt')) $('cs-m-prompt').value = prevPrompt;
        if ($('cs-m-answer')) $('cs-m-answer').value = prevAnswer;
      });

      $('btn-cs-manual-prev')?.addEventListener('click', () => {
        const sec = Math.max(0, Number($('cs-m-start')?.value) || 0);
        toggleModalPreview(state.manualFileUrl, sec);
        const btn = $('btn-cs-manual-prev');
        if (btn) btn.textContent = state.previewPlayingUrl === state.manualFileUrl ? '⏹ 停' : '🔊 試聽確認';
      });

      $('form-chorus-manual')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const title = $('cs-m-title')?.value.trim();
        if (!title) { showToast('請輸入歌名！'); return; }
        const artist = $('cs-m-artist')?.value.trim() || '自訂金曲';
        const era = $('cs-m-era')?.value || 'modern';
        const startSec = Math.max(0, Number($('cs-m-start')?.value) || 0);
        const rawUrl = $('cs-m-url')?.value.trim() || '';
        const lyricPrompt = $('cs-m-prompt')?.value.trim() || `播放《${title}》副歌停下後，接著唱！`;
        const lyricAnswer = $('cs-m-answer')?.value.trim() || '（自訂歌曲未填標準歌詞，請以原曲對答案或裁判自由判定！）';
        const playNow = Boolean($('cs-m-playnow')?.checked);

        let finalUrl = state.manualFileUrl || '';
        let artwork = '';
        const isLocalFile = Boolean(state.manualFileUrl);

        if (!finalUrl) {
          const isDirectAudio = /\.(mp3|m4a|wav|ogg|aac)(\?|$)/i.test(rawUrl) || /^https?:\/\/audio-/i.test(rawUrl);
          if (isDirectAudio) {
            finalUrl = rawUrl;
          } else {
            state.manualSaving = true;
            const res = await searchItunesJsonp(`${artist === '自訂金曲' ? '' : artist} ${title}`.trim(), 1);
            state.manualSaving = false;
            if (res.length && res[0].previewUrl) {
              finalUrl = res[0].previewUrl;
              artwork = res[0].artwork || '';
            }
          }
        }

        const newId = (isLocalFile ? 'loc_' : 'cu_') + Date.now();
        const newSong = {
          id: newId,
          isLocalFile,
          isChorusCustom: !isLocalFile,
          era,
          eraLabel: isLocalFile ? '📁 本機音檔' : finalUrl ? '⭐ 我的加歌' : '🎤 純清唱／外接音響',
          title,
          artist,
          year: '自訂',
          startSec,
          previewUrl: finalUrl,
          artwork,
          lyricPrompt,
          lyricAnswer
        };

        if (isLocalFile) {
          state.sessionLocalSongs.unshift(newSong);
        } else {
          const next = loadChorusCustomSongs();
          next.unshift(newSong);
          saveChorusCustomSongs(next);
        }

        // 清空暫存選檔指標（保留已建立的 blob URL 供歌曲播放）
        state.manualFileUrl = '';
        state.manualFileName = '';
        stopModalPreview();
        soundFX.win();
        rebuildDeck(state.room ? state.room.seed : null);

        if (playNow) {
          jumpToSongById(newId);
        } else {
          showToast(`已新增《${title}》到歌單！`);
          state.modalTab = 'manage';
          renderRoomBar();
          render();
          renderBody();
        }
      });

      // Tab 3: 全部歌單點歌／刪除
      $('cs-manage-query')?.addEventListener('input', (e) => {
        state.manageQuery = e.target.value;
        const caret = e.target.selectionStart;
        renderBody();
        const el = $('cs-manage-query');
        if (el) {
          el.focus();
          try { el.setSelectionRange(caret, caret); } catch {}
        }
      });

      document.querySelectorAll('[data-jump-cs]').forEach((btn) => {
        btn.addEventListener('click', () => {
          soundFX.click();
          jumpToSongById(btn.dataset.jumpCs);
        });
      });

      document.querySelectorAll('[data-del-cs-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          soundFX.click();
          const delId = btn.dataset.delCsId;
          state.sessionLocalSongs = state.sessionLocalSongs.filter((s) => s.id !== delId);
          const next = loadChorusCustomSongs().filter((s) => s.id !== delId);
          saveChorusCustomSongs(next);
          rebuildDeck(state.room ? state.room.seed : null);
          renderRoomBar();
          render();
          renderBody();
          showToast('已刪除該首自訂歌曲！');
        });
      });
    };

    renderBody();
  }

  function startVoiceRecognition() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      showToast('此瀏覽器不支援語音辨識，請改用下方歌詞輸入框或現場裁判給分！');
      return;
    }
    if (state.isListening) {
      stopSpeech();
      render();
      if (state.guessInput.trim()) {
        showToast('🎤 收音完成！按下「🎯 驗收計分！」看命中率！');
      }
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
      const st = $('chorus-mic-status');
      if (st) st.textContent = text ? `👂 辨識中：「${text}」` : '🔴 正在聆聽中… 請對著麥克風唱出下一句！';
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
      if (btn) {
        btn.classList.remove('listening');
        btn.textContent = '🎙️ 開麥克風接唱（即時語音辨識歌詞）';
      }
      const st = $('chorus-mic-status');
      if (st) {
        st.textContent = state.guessInput.trim()
          ? '✅ 收音已填入下方輸入框，按下「🎯 驗收計分！」看分數！'
          : '💡 點上方麥克風直接開唱，或直接在下方輸入歌詞驗收！';
      }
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

  function renderLyricBlanksHtml(answer) {
    const raw = String(answer || '');
    if (!raw || raw.includes('自訂歌曲未填標準歌詞')) {
      return `
        <div class="chorus-blank-box">
          <div class="chorus-blank-label">🎶 本曲自由接唱模式（請直接唱完下一句，或按原曲對答案！）</div>
        </div>
      `;
    }
    const cleaned = raw.replace(/（[^）]*）|\([^)]*\)|\[[^\]]*\]/g, '').trim();
    const chars = Array.from(cleaned);
    let wordCount = 0;
    const tiles = chars
      .map((ch) => {
        if (/\s/.test(ch)) {
          return '<span class="chorus-blank-punct">&nbsp;</span>';
        }
        if (/[，,。！!？?、；;：:·\-_~～…\.「」『』]/.test(ch)) {
          return `<span class="chorus-blank-punct">${escapeHtml(ch)}</span>`;
        }
        wordCount += 1;
        return '<span class="chorus-blank-slot" aria-hidden="true">＿</span>';
      })
      .join('');

    if (!wordCount) {
      return `
        <div class="chorus-blank-box">
          <div class="chorus-blank-label">🎶 準備接唱下一句！唱完可按「原曲對答案」或直接驗收！</div>
        </div>
      `;
    }

    return `
      <div class="chorus-blank-box" aria-label="接唱字數提示共 ${wordCount} 字">
        <div class="chorus-blank-label">🎶 準備接唱下一句（共 <strong>${wordCount}</strong> 字）：</div>
        <div class="chorus-blank-tiles">${tiles}</div>
      </div>
    `;
  }

  function render() {
    const stage = $('stage-chorus');
    if (!stage) return;
    const song = currentSong();
    const activePlayer = state.players[state.activePlayerIdx] || state.players[0];
    const hideSongTitle = state.blindMode && (state.phase === 'ready' || state.phase === 'playing');
    const customCount = getCustomSongCount();

    const cutInfo = getSongCutInfo(song);
    const cutDesc =
      state.cutSeconds === 'smart'
        ? (cutInfo.isSmart ? `精準卡點（${cutInfo.startSec.toFixed(1)}s → ${cutInfo.endSec.toFixed(1)}s）` : '固定 8 秒')
        : Number(state.cutSeconds) > 0
          ? `${state.cutSeconds} 秒`
          : '手動 DJ';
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
              ${!song.previewUrl
                ? '🎤 開始接唱倒數（純清唱／外接音響）'
                : state.cutSeconds === 'smart'
                  ? (cutInfo.isSmart ? `🎯 播副歌精準卡點（${cutInfo.durationSec.toFixed(1)} 秒後句尾驟停！）` : '▶️ 播一小段副歌（8 秒後驟停！）')
                  : Number(state.cutSeconds) > 0
                    ? `▶️ 播一小段副歌（${state.cutSeconds} 秒後驟停！）`
                    : '▶️ 開始播副歌（手動 DJ 隨時切停！）'}
            </button>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <button type="button" class="btn btn-outline" id="btn-chorus-skip-song">⏭️ 換一首歌</button>
              <button type="button" class="btn btn-accent" id="btn-chorus-stage-add">➕ 自己添加歌曲／點歌</button>
            </div>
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
            <strong class="mono-accent" id="chorus-cut-countdown">${state.cutSeconds === 'smart' || Number(state.cutSeconds) > 0 ? `${cutInfo.durationSec.toFixed(1)} 秒` : 'DJ 模式'}</strong>
          </div>
          <button type="button" class="btn btn-danger btn-lg btn-block" id="btn-chorus-cut-now" style="margin-top:12px;">
            ✋ 就在這停！換你接唱！
          </button>
        </div>
      `;
    } else if (state.phase === 'singing') {
      const showInputBox = state.judgeMode === 'both' || state.judgeMode === 'auto';
      const showJudgeBox = state.judgeMode === 'both' || state.judgeMode === 'judge';
      centerStageHtml = `
        <div class="chorus-stage-card singing">
          <div class="chorus-sing-banner">
            <span class="chorus-mic-bounce">🎤</span>
            <div>
              <strong>音樂驟停！換【${escapeHtml(activePlayer.name)}】接唱下一句！</strong>
              <small>剛剛停在 ${state.stoppedAt.toFixed(1)} 秒・唱對下一句才拿分數！</small>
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

          ${renderLyricBlanksHtml(song.lyricAnswer)}

          ${
            showInputBox
              ? `<div class="chorus-sing-input-box">
                  <button type="button" class="btn chorus-mic-btn btn-block ${state.isListening ? 'listening' : ''}" id="btn-chorus-mic">
                    ${state.isListening ? '🔴 正在收音中… 唱完點我停止！' : '🎙️ 開麥克風接唱（即時語音辨識歌詞）'}
                  </button>
                  <div class="chorus-mic-status" id="chorus-mic-status">
                    ${state.isListening ? '🔴 正在聆聽中… 請對著麥克風唱出下一句！' : '💡 命中率 ≥85% 完美 +2 分 / ≥60% 過關 +1 分，也能直接打字送出：'}
                  </div>
                  <form class="chorus-auto-form" id="form-chorus-lyric">
                    <div class="chorus-input-row">
                      <input type="text" id="input-chorus-lyric" class="action-input" placeholder="點上方麥克風直接唱，或輸入接唱的下一句歌詞…" value="${escapeHtml(state.guessInput)}" autocomplete="off" />
                      <button type="submit" class="btn btn-primary chorus-verify-btn">🎯 驗收計分！</button>
                    </div>
                  </form>
                </div>`
              : ''
          }

          <div class="chorus-aux-grid">
            <button type="button" class="chip-btn" id="btn-chorus-replay">${state.playbackKind === 'replay' ? '⏹ 停止重聽' : '🔁 重聽剛剛副歌'}</button>
            <button type="button" class="chip-btn accent-chip" id="btn-chorus-verify">${state.playbackKind === 'verify' ? '⏹ 停止原曲對答案' : '🔊 從停歌處播原曲對答案！'}</button>
            <button type="button" class="chip-btn" id="btn-chorus-toggle-prompt">${state.promptShown ? '🙈 隱藏前一句' : '👀 偷看前一句引導詞'}</button>
            <button type="button" class="chip-btn" id="btn-chorus-toggle-answer">${state.answerShown ? '🙈 隱藏標準歌詞' : '🔐 展開標準歌詞（裁判用）'}</button>
          </div>

          ${state.promptShown ? `<div class="chorus-lyric-box prompt"><strong>剛剛播到的前一句：</strong>${escapeHtml(song.lyricPrompt)}</div>` : ''}
          ${state.answerShown ? `<div class="chorus-lyric-box answer"><strong>✅ 緊接著要唱的下一句：</strong>${escapeHtml(song.lyricAnswer)}${state.cutSeconds !== 'smart' && song.fullChorus ? `<div style="margin-top:6px;padding-top:6px;border-top:1px dashed rgba(30,27,75,0.28);font-size:0.86rem;"><strong>📜 本段完整副歌參考（手動／固定秒數對照用）：</strong>${escapeHtml(song.fullChorus)}</div><small style="display:block;margin-top:4px;opacity:0.82;">💡 建議按下上方「🔊 從停歌處播原曲對答案！」核對最精準！</small>` : ''}</div>` : ''}

          ${
            showJudgeBox
              ? `<div class="chorus-judge-panel">
                  <div class="chorus-judge-hint">${state.judgeMode === 'both' ? '👨‍⚖️ 現場直接清唱？大家聽完也能直接給分：' : '👨‍⚖️ 唱對才有分數！請大家評分：'}</div>
                  <div class="chorus-judge-grid">
                    <button type="button" class="btn btn-success-solid" id="btn-chorus-perfect">🌟 完美唱對<br/><small>+2 分</small></button>
                    <button type="button" class="btn btn-warning-solid" id="btn-chorus-pass">✅ 大致唱對<br/><small>+1 分</small></button>
                    <button type="button" class="btn btn-danger" id="btn-chorus-fail">❌ 唱錯／忘詞<br/><small>0 分</small></button>
                  </div>
                </div>`
              : ''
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
          <button type="button" class="chip-btn accent-chip" id="btn-chorus-custom-song">➕ 自己加歌／管理歌單${customCount ? ` (${customCount})` : ''}</button>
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
            <button type="button" class="chip-btn ${state.cutSeconds === 'smart' ? 'accent-chip' : ''}" data-ccut="smart">🎯 精準卡點（推薦）</button>
            <button type="button" class="chip-btn ${state.cutSeconds === 5 ? 'accent-chip' : ''}" data-ccut="5">🔥 5秒</button>
            <button type="button" class="chip-btn ${state.cutSeconds === 8 ? 'accent-chip' : ''}" data-ccut="8">8秒</button>
            <button type="button" class="chip-btn ${state.cutSeconds === 12 ? 'accent-chip' : ''}" data-ccut="12">12秒</button>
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
            <button type="button" class="chip-btn ${state.judgeMode === 'both' ? 'accent-chip' : ''}" data-cjudge="both">🎤 語音／打字＋裁判（推薦）</button>
            <button type="button" class="chip-btn ${state.judgeMode === 'auto' ? 'accent-chip' : ''}" data-cjudge="auto">🤖 純電腦驗詞</button>
            <button type="button" class="chip-btn ${state.judgeMode === 'judge' ? 'accent-chip' : ''}" data-cjudge="judge">👨‍⚖️ 純裁判給分</button>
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
    $('btn-chorus-custom-song')?.addEventListener('click', () => openCustomSongModal('search'));
    $('btn-chorus-stage-add')?.addEventListener('click', () => openCustomSongModal('search'));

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
        const v = b.dataset.ccut;
        state.cutSeconds = v === 'smart' ? 'smart' : Number(v);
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
      const song = currentSong();
      if (!song.previewUrl) {
        playTrackSegment({ startSec: 0, endSec: null, durationSec: 0, kind: 'snippet' });
        return;
      }
      const cutInfo = getSongCutInfo(song);
      state.phase = 'playing';
      state.stoppedAt = 0;
      render();
      playTrackSegment({
        startSec: cutInfo.startSec,
        endSec: cutInfo.endSec,
        durationSec: cutInfo.durationSec,
        kind: 'snippet',
        onAutoEnd: (exactPos) => triggerChorusCutOff(false, exactPos)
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
      const song = currentSong();
      const sStart = getSongStartSec(song);
      const endAt = state.stoppedAt > sStart + 0.5 ? state.stoppedAt : sStart + 6;
      playTrackSegment({ startSec: sStart, endSec: endAt, durationSec: endAt - sStart, kind: 'replay' });
      renderAuxAudioButtons();
    });
    $('btn-chorus-verify')?.addEventListener('click', () => {
      soundFX.click();
      if (state.playbackKind === 'verify') {
        stopAudioOnly();
        renderAuxAudioButtons();
        return;
      }
      // 120ms 預捲避免 AAC 影格切換吃掉第一個字
      const basePos = state.stoppedAt || getSongStartSec(currentSong());
      const resumeAt = Math.max(0, basePos - 0.12);
      playTrackSegment({ startSec: resumeAt, endSec: resumeAt + 8.5, durationSec: 8.5, kind: 'verify' });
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
      const sStart = getSongStartSec(currentSong());
      playTrackSegment({
        startSec: sStart,
        endSec: null,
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
