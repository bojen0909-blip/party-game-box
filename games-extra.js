/**
 * 派對遊戲盒 — 9 款加碼派對遊戲完整互動控制器
 * 包含：
 *  - 🎵 歌詞接力／前奏猜歌（YouTube 3秒盲聽前奏、老歌/新歌各半、年齡層性別客製歌單、手動加歌、入房年齡性別報到＆搶答鈴）
 *  - ⚡ 默契大考驗（30秒齊聲喊答案 ＋ 數到三比動作 ＋ 倒數計時緊張配樂）
 *  - 💣 終極密碼（1～100 / 1～500 動態縮小區間 ＋ 爆炸震撼 ＋ 輸家倒飲料/答題任務）
 *  - 🐢 海龜湯（18題精選 ＋ 主持人防雷湯底/音效回應鍵/3條提示 ＋ 偵探玩家防雷筆記）
 *  - 🥁 節奏拍手接龍（Ｎ的倍數 ＋ 逛三園 ＋ 內建鼓點節拍器＋自動加速模式）
 *  - 🖐️ 我從來沒有（互動 5 根手指 ＋ 75+ 題庫 ＋ 折完 5 指抽小懲罰）
 *  - 🤪 表情包模仿大賽（8張AI生成爆笑表情＋20款卡通插畫＋相簿上傳 ＋ 3秒快門定格 ＋ 投票換關主）
 *  - 🐺 狼人殺（6～12人板子 ＋ 角色能力說明卡 ＋ 自動中文語音法官引導進程 ＋ QR開房發牌）
 *  - ⚔️ 阿瓦隆（5～10人官方板子 ＋ 角色能力卡＆自動夜晚情報 ＋ 閉眼相認語音引導 ＋ 5輪秘密任務＆刺殺梅林）
 */

import {
  BUILTIN_SONGS,
  SONG_AGE_GROUPS,
  loadCustomSongs,
  saveCustomSongs,
  SYNC_VOICE_TOPICS,
  SYNC_POSE_PROMPTS,
  BOMB_PENALTIES,
  BOMB_ITEM_CARDS,
  TURTLE_SOUPS,
  RHYTHM_ACTIONS,
  RHYTHM_PARKS,
  NEVER_CATEGORIES,
  MEME_FACES,
  renderMemeSvg,
  extractYoutubeId,
  WEREWOLF_ROLES,
  buildWerewolfDeck,
  AVALON_ROLES,
  AVALON_BOARD_CONFIG,
  buildAvalonDeck,
  EMOJI_RIDDLE_CATS,
  EMOJI_RIDDLES
} from './party-data.js';
import { soundFX, voiceNarrator } from './sound.js';
import {
  PARTY_GAMES,
  encodePartyRoom,
  buildPartyShareUrl,
  seededShuffle
} from './room-sync.js';

// AI 生成的 8 張 3D 搞笑表情包（放最前面讓大家一進來就笑翻，後面接著 20 款卡通插畫！）
const AI_MEME_CARDS = [
  { id: 'ai1', img: './assets/meme_ai_1.jpg', title: '禮拜一早上鬧鐘響的瞬間', caption: '「完蛋啦！！已經遲到半小時！」', tip: '雙手捧臉、眼睛瞪到像銅鈴、下巴掉到地上！' },
  { id: 'ai2', img: './assets/meme_ai_2.jpg', title: '早知道你是臥底的邪魅一笑', caption: '「呵…一切都在我計畫之中😏」', tip: '單邊挑眉、歪嘴露出一副超級欠揍的得意笑！' },
  { id: 'ai3', img: './assets/meme_ai_3.jpg', title: '拜託請我喝珍奶＆吃宵夜', caption: '「拜託啦～就喝這一杯就好🥹」', tip: '眉毛變八字眉、眨巴無辜大眼、嘟嘴裝可憐！' },
  { id: 'ai4', img: './assets/meme_ai_4.jpg', title: '一口咬到超酸檸檬或香菜', caption: '「酸到五官全部擠在一起了啦！」', tip: '眼睛緊閉、鼻子皺起、嘴巴抿成一團越皺越好笑！' },
  { id: 'ai5', img: './assets/meme_ai_5.jpg', title: '放假徹底放飛崩壞吐舌臉', caption: '「明天放假不用上班上課啦🤪」', tip: '故意鬥雞眼或大小眼，舌頭大大歪吐出來！' },
  { id: 'ai6', img: './assets/meme_ai_6.jpg', title: '紅包打開看到大鈔狂喜臉', caption: '「發財啦！！謝謝老闆謝謝爸媽🤩」', tip: '雙眼放光、張嘴大笑到最大、舉手歡呼！' },
  { id: 'ai7', img: './assets/meme_ai_7.jpg', title: '寒流洗澡突然沒熱水瞬間', caption: '「好冷好冷冷到牙齒打架🥶」', tip: '縮脖子發抖、咬緊上下牙齒全身凍僵！' },
  { id: 'ai8', img: './assets/meme_ai_8.jpg', title: '氣到耳朵冒煙小河豚臉', caption: '「誰偷吃了我冰在冰箱的布丁😤」', tip: '雙頰鼓到最圓、眉頭倒豎、氣噗噗瞪前方！' }
];

const ALL_MEMES = [...AI_MEME_CARDS, ...MEME_FACES];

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

/* ============================================================================
 * YouTube IFrame API 動態載入器
 * ============================================================================ */
let ytApiReadyPromise = null;
function loadYoutubeApi() {
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (ytApiReadyPromise) return ytApiReadyPromise;
  ytApiReadyPromise = new Promise((resolve) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prev === 'function') prev();
      resolve(window.YT);
    };
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    tag.async = true;
    document.head.appendChild(tag);
  });
  return ytApiReadyPromise;
}

export function initExtraGames(hostApi) {
  const { showToast, openQrModal, openActionModal, closeActionModal, triggerConfetti } = hostApi;

  // 各款遊戲目前房間狀態（若透過建立房間或輸入代碼進入）
  const activeRooms = {
    music: null,
    sync: null,
    bomb: null,
    turtle: null,
    rhythm: null,
    never: null,
    meme: null,
    werewolf: null,
    avalon: null,
    emoji: null
  };

  // 共用房間列渲染器（讓每款遊戲都能 1 鍵建立房間取得 QR Code／代碼，或同步切換局數！）
  function renderRoomBar(gameId, containerId, { getCreateOpts, onRoundChange, extraHtml = '' }) {
    const box = $(containerId);
    if (!box) return;
    const room = activeRooms[gameId];
    const meta = PARTY_GAMES.find((g) => g.id === gameId);

    if (!room) {
      box.innerHTML = `
        <div class="grb-left">
          <span>📱 目前為本機同桌遊玩</span>
          ${extraHtml}
        </div>
        <div class="grb-actions">
          <button type="button" class="chip-btn accent-chip" data-create-room="${gameId}">🌐 開房產生 QR／代碼</button>
        </div>
      `;
      box.querySelector(`[data-create-room="${gameId}"]`).addEventListener('click', () => {
        soundFX.click();
        const opts = getCreateOpts ? getCreateOpts() : { playerCount: meta.defaultPlayers, modeOpt: 0 };
        const seed = Math.floor(Math.random() * 65536);
        const code = encodePartyRoom(gameId, { ...opts, seed });
        activeRooms[gameId] = {
          gameId,
          code,
          playerCount: opts.playerCount || meta.defaultPlayers,
          modeOpt: opts.modeOpt || 0,
          seed,
          round: 1
        };
        if (onRoundChange) onRoundChange(activeRooms[gameId]);
        renderRoomBar(gameId, containerId, { getCreateOpts, onRoundChange, extraHtml });
        openQrModal(code, buildPartyShareUrl(code, 1), `${meta.emoji} ${meta.title} 房間`);
        showToast(`已建立房間 ${code}！讓朋友掃碼或輸入代碼加入`);
      });
    } else {
      box.innerHTML = `
        <div class="grb-left">
          <span>🌐 房間 <strong class="mono-accent">${room.code}</strong></span>
          <span class="badge-pill">${room.playerCount} 人</span>
          <span class="badge-pill">同步第 ${room.round} 局</span>
          ${extraHtml}
        </div>
        <div class="grb-actions">
          <button type="button" class="chip-btn" data-room-prev="${gameId}">◀ 上一局</button>
          <button type="button" class="chip-btn" data-room-next="${gameId}">下一局 ▶</button>
          <button type="button" class="chip-btn accent-chip" data-room-qr="${gameId}">📲 QR／代碼</button>
          <button type="button" class="chip-btn" data-room-exit="${gameId}">退出房間</button>
        </div>
      `;
      box.querySelector(`[data-room-prev="${gameId}"]`).addEventListener('click', () => {
        if (room.round <= 1) return;
        soundFX.click();
        room.round -= 1;
        if (onRoundChange) onRoundChange(room);
        renderRoomBar(gameId, containerId, { getCreateOpts, onRoundChange, extraHtml });
      });
      box.querySelector(`[data-room-next="${gameId}"]`).addEventListener('click', () => {
        soundFX.click();
        room.round += 1;
        if (onRoundChange) onRoundChange(room);
        renderRoomBar(gameId, containerId, { getCreateOpts, onRoundChange, extraHtml });
      });
      box.querySelector(`[data-room-qr="${gameId}"]`).addEventListener('click', () => {
        soundFX.click();
        openQrModal(room.code, buildPartyShareUrl(room.code, room.round), `${meta.emoji} ${meta.title} 房間`);
      });
      box.querySelector(`[data-room-exit="${gameId}"]`).addEventListener('click', () => {
        soundFX.click();
        activeRooms[gameId] = null;
        renderRoomBar(gameId, containerId, { getCreateOpts, onRoundChange, extraHtml });
        showToast('已切回本機模式');
      });
    }
  }

  /* ==========================================================================
   * GAME 2: 🎵 歌詞接力／前奏猜歌（越播越長直到猜出 ＋ 有／無主持人雙模式）
   * ========================================================================== */
  const CLIP_STEPS = [3, 6, 10, 15, 22, 30, Infinity];

  const musicState = {
    mode: 'alternate', // alternate | random | custom_age
    judgeMode: 'hostless', // hostless (無主持人輸歌名自動判) | host (有主持人看謎底判定)
    hostSecretVisible: false,
    clipStepIdx: 0, // 0..6 對應 3s, 6s, 10s, 15s, 22s, 30s, Infinity
    lastPlayedStepIdx: 0,
    solvedCurrent: false,
    selectedAges: ['senior', 'parent', 'youth', 'kids'],
    genderPref: 'mix', // mix | female | male
    myProfile: null, // 入房報到者填寫的 { name, age, gender }
    teams: [
      { name: '👨‍👩‍👧 爸媽長輩隊', score: 0 },
      { name: '🧒 小孩年輕隊', score: 0 }
    ],
    deck: [],
    index: 0,
    audioEl: null,
    ytPlayer: null,
    ytReady: false,
    stopClipTimer: null,
    clipCountdownTimer: null,
    pendingPlay: null
  };

  // JSONP 搜尋 Apple iTunes 正版 30 秒高音質試聽（零 CORS 問題、零版權內嵌封鎖！）
  function searchItunesJsonp(term, limit = 6) {
    return new Promise((resolve) => {
      const cbName = '__itunesCb_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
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

  function ensureAudioEl() {
    if (!musicState.audioEl) {
      const a = new Audio();
      a.preload = 'auto';
      a.playsInline = true;
      musicState.audioEl = a;
    }
    return musicState.audioEl;
  }

  // 智慧歌名比對（忽略空白標點、大小寫、度數符號與常見簡繁體差異）
  function normalizeSongGuess(str) {
    const simpToTrad = {
      '爱': '愛', '听': '聽', '来': '來', '话': '話', '气': '氣', '强': '強',
      '乌': '烏', '酱': '醬', '热': '熱', '学': '學', '猫': '貓', '楼': '樓',
      '机': '機', '头': '頭', '点': '點', '风': '風', '恋': '戀', '梦': '夢',
      '国': '國', '华': '華', '声': '聲', '乐': '樂', '这': '這', '里': '裡',
      '们': '們', '为': '為', '与': '與', '无': '無', '飞': '飛', '开': '開'
    };
    return String(str || '')
      .toLowerCase()
      .replace(/[°℃c]/g, (m) => (m === 'c' ? 'c' : '度'))
      .split('')
      .map((ch) => simpToTrad[ch] || ch)
      .join('')
      .replace(/[\s《》「」『』()（）\[\]【】.,，。!！?？·\-_'"~～]/g, '');
  }

  function isSongTitleMatch(guessRaw, song) {
    const g = normalizeSongGuess(guessRaw);
    const t = normalizeSongGuess(song.title);
    if (!g || !t) return false;
    if (g === t) return true;
    // 允許輸入完整歌名附帶歌手（如「鄧麗君月亮代表我的心」），或歌名較長時輸入核心詞（如「熱愛105度」對「熱愛105°C的你」）
    if (g.includes(t)) return true;
    if (t.includes(g) && g.length >= Math.min(4, t.length)) return true;
    // 特例容錯：熱愛105度的你 去掉度/c 也能對
    const gNum = g.replace(/[度c]/g, '');
    const tNum = t.replace(/[度c]/g, '');
    if (gNum && gNum === tNum) return true;
    if (tNum.includes(gNum) && gNum.length >= 4) return true;
    return false;
  }

  function getCurrentRewardPoints() {
    const usedIdx = musicState.lastPlayedStepIdx;
    if (usedIdx <= 0) return 3; // 3 秒神耳！
    if (usedIdx === 1) return 2; // 6 秒高手！
    return 1;
  }

  function getAllSongs() {
    const custom = loadCustomSongs();
    return [...BUILTIN_SONGS, ...custom];
  }

  function buildMusicDeck(seedOverride = null) {
    const all = getAllSongs();
    const shuffleFn = (arr, salt = 1) =>
      seedOverride !== null
        ? seededShuffle(arr, seedOverride, salt)
        : [...arr].sort(() => Math.random() - 0.5);

    let list = [];
    if (musicState.mode === 'alternate') {
      const classics = shuffleFn(all.filter((s) => s.era === 'classic'), 11);
      const moderns = shuffleFn(all.filter((s) => s.era !== 'classic'), 22);
      const maxLen = Math.max(classics.length, moderns.length);
      for (let i = 0; i < maxLen; i++) {
        if (i < classics.length) list.push(classics[i]);
        if (i < moderns.length) list.push(moderns[i]);
      }
    } else if (musicState.mode === 'random') {
      list = shuffleFn(all, 33);
    } else {
      // 年齡層＋性別客製化出題！
      const ages = musicState.selectedAges.length ? musicState.selectedAges : ['senior', 'parent', 'youth', 'kids'];
      let matched = all.filter((s) => ages.includes(s.ageGroup) || s.isCustom);
      if (!matched.length) matched = all;

      if (musicState.genderPref === 'female') {
        const pref = shuffleFn(matched.filter((s) => s.vibe === 'female' || s.vibe === 'all'), 41);
        const rest = shuffleFn(matched.filter((s) => s.vibe === 'male'), 42);
        list = [...pref, ...rest];
      } else if (musicState.genderPref === 'male') {
        const pref = shuffleFn(matched.filter((s) => s.vibe === 'male' || s.vibe === 'all'), 43);
        const rest = shuffleFn(matched.filter((s) => s.vibe === 'female'), 44);
        list = [...pref, ...rest];
      } else {
        // 讓不同年齡層交替出現，最公平！
        const buckets = ages.map((a, idx) => shuffleFn(matched.filter((s) => s.ageGroup === a), 50 + idx));
        const customOnly = shuffleFn(matched.filter((s) => s.isCustom), 99);
        if (customOnly.length) buckets.push(customOnly);
        const maxB = Math.max(0, ...buckets.map((b) => b.length));
        for (let i = 0; i < maxB; i++) {
          for (const b of buckets) {
            if (i < b.length) list.push(b[i]);
          }
        }
      }
    }

    musicState.deck = list.length ? list : all;
    musicState.index = 0;
    updateMusicSummary();
    renderCurrentSong();
  }

  function updateMusicSummary() {
    const customCount = loadCustomSongs().length;
    const extraCustom = customCount ? `（含 ${customCount} 首手動加歌）` : '';
    const el = $('music-deck-summary');
    if (!el) return;
    if (musicState.mode === 'alternate') {
      el.textContent = `⚖️ 目前歌單：${musicState.deck.length} 首（經典老歌 50% ↔ 抖音／流行新歌 50% 交替）${extraCustom}`;
    } else if (musicState.mode === 'random') {
      el.textContent = `🎲 目前歌單：${musicState.deck.length} 首全隨機熱門歌曲大亂鬥！${extraCustom}`;
    } else {
      const ageNames = SONG_AGE_GROUPS.filter((g) => musicState.selectedAges.includes(g.id)).map((g) => g.emoji + g.label.split(' ')[0]);
      const gText = musicState.genderPref === 'female' ? '偏女生抒情甜歌' : musicState.genderPref === 'male' ? '偏男生熱血搖滾' : '男女綜合平衡';
      el.textContent = `🎂 客製歌單（${musicState.deck.length} 首）：${ageNames.join('＋') || '全齡'} ・ ${gText}${extraCustom}`;
    }
  }

  function renderMusicAgeChips() {
    const wrap = $('music-age-chips');
    if (!wrap) return;
    wrap.innerHTML = SONG_AGE_GROUPS.map((g) => {
      const active = musicState.selectedAges.includes(g.id) ? 'active' : '';
      return `<button type="button" class="age-chip ${active}" data-age-id="${g.id}">${g.emoji} ${g.label}</button>`;
    }).join('');
    wrap.querySelectorAll('.age-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundFX.click();
        const id = btn.dataset.ageId;
        if (musicState.selectedAges.includes(id)) {
          if (musicState.selectedAges.length === 1) {
            showToast('至少要保留 1 個年齡層喔！');
            return;
          }
          musicState.selectedAges = musicState.selectedAges.filter((x) => x !== id);
        } else {
          musicState.selectedAges.push(id);
        }
        musicState.mode = 'custom_age';
        syncMusicModeTabs();
        renderMusicAgeChips();
        buildMusicDeck(activeRooms.music ? activeRooms.music.seed : null);
      });
    });
  }

  function syncMusicModeTabs() {
    $('music-mode-tabs')?.querySelectorAll('button').forEach((b) => {
      b.classList.toggle('active', b.dataset.mmode === musicState.mode);
    });
  }

  function renderMusicScoreboard() {
    const grid = $('music-scoreboard');
    if (!grid) return;
    $('music-team-count').textContent = String(musicState.teams.length);
    grid.innerHTML = musicState.teams
      .map(
        (t, idx) => `
      <div class="score-team-card">
        <input type="text" value="${escapeHtml(t.name)}" data-team-name="${idx}" maxlength="14" aria-label="隊伍名稱"/>
        <div class="score-team-bottom">
          <span class="score-val">${t.score} 分</span>
          <div class="mini-stepper">
            <button type="button" data-team-delta="${idx}" data-d="-1">−</button>
            <button type="button" data-team-delta="${idx}" data-d="1">＋</button>
          </div>
        </div>
      </div>`
      )
      .join('');
    grid.querySelectorAll('input[data-team-name]').forEach((inp) => {
      inp.addEventListener('input', () => {
        musicState.teams[Number(inp.dataset.teamName)].name = inp.value;
      });
    });
    grid.querySelectorAll('button[data-team-delta]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.teamDelta);
        const d = Number(btn.dataset.d);
        musicState.teams[idx].score = Math.max(0, musicState.teams[idx].score + d);
        if (d > 0) soundFX.win();
        else soundFX.click();
        renderMusicScoreboard();
      });
    });
  }

  function stopMusicPlayback() {
    clearTimeout(musicState.stopClipTimer);
    clearInterval(musicState.clipCountdownTimer);
    musicState.stopClipTimer = null;
    musicState.clipCountdownTimer = null;
    $('yt-wave')?.classList.remove('playing');
    soundFX.setVideoDucking(false);
    if (musicState.audioEl) {
      try {
        musicState.audioEl.pause();
      } catch {
        // ignore
      }
    }
    if (musicState.ytPlayer && typeof musicState.ytPlayer.pauseVideo === 'function') {
      try {
        musicState.ytPlayer.pauseVideo();
      } catch {
        // ignore
      }
    }
  }

  function currentSong() {
    if (!musicState.deck.length) buildMusicDeck();
    return musicState.deck[musicState.index % musicState.deck.length];
  }

  function renderMusicEscalateUI() {
    const bar = $('music-escalate-bar');
    if (bar) {
      bar.querySelectorAll('.esc-step').forEach((el, i) => {
        el.classList.toggle('active', i === musicState.clipStepIdx);
        el.classList.toggle('done', i < musicState.clipStepIdx);
      });
    }
    const nextSec = CLIP_STEPS[Math.min(musicState.clipStepIdx, CLIP_STEPS.length - 1)];
    const curSec = CLIP_STEPS[Math.min(musicState.lastPlayedStepIdx, CLIP_STEPS.length - 1)];
    const growBtn = $('btn-play-grow');
    if (growBtn) {
      if (nextSec === Infinity) {
        growBtn.textContent = '♾️ 無上限播到猜出！';
      } else if (musicState.clipStepIdx === 0) {
        growBtn.textContent = '▶ 播 3 秒前奏（越播越長）';
      } else {
        growBtn.textContent = `▶ 延長播 ${nextSec} 秒（越播越長）`;
      }
    }
    const replayBtn = $('btn-play-replay');
    if (replayBtn) {
      replayBtn.textContent = curSec === Infinity ? '🔁 繼續播整首' : `🔁 重聽 ${curSec} 秒`;
    }
  }

  function renderMusicJudgePanels() {
    const isHost = musicState.judgeMode === 'host';
    $('music-judge-tabs')?.querySelectorAll('button').forEach((b) => {
      b.classList.toggle('active', b.dataset.mjudge === musicState.judgeMode);
    });
    $('music-hostless-panel')?.classList.toggle('hidden', isHost);
    $('music-host-panel')?.classList.toggle('hidden', !isHost);

    const song = currentSong();
    if (!song) return;

    // 有主持人模式：更新謎底卡與各隊直接給分判定按鈕
    const secretBody = $('music-host-secret-body');
    if (secretBody) {
      secretBody.innerHTML = musicState.hostSecretVisible
        ? `🎵 正解：<strong>${escapeHtml(song.artist)}《${escapeHtml(song.title)}》</strong>（${escapeHtml(song.year)}）<br/><small>🎤 接力下一句：${escapeHtml(song.lyricAnswer)}</small>`
        : '🔒 已隱藏謎底（主持人點擊右上角偷看，別讓玩家看到！）';
    }

    const judgeRow = $('music-host-judge-row');
    if (judgeRow) {
      const pts = getCurrentRewardPoints();
      judgeRow.innerHTML =
        musicState.teams
          .map(
            (t, idx) =>
              `<button type="button" class="btn btn-success-solid" data-host-award="${idx}">✅ ${escapeHtml(t.name)} 答對 +${pts}分</button>`
          )
          .join('') +
        `<button type="button" class="btn btn-outline" id="btn-host-wrong-extend">❌ 猜錯！再播長一點</button>`;

      judgeRow.querySelectorAll('[data-host-award]').forEach((b) => {
        b.addEventListener('click', () => {
          const idx = Number(b.dataset.hostAward);
          const reward = getCurrentRewardPoints();
          musicState.teams[idx].score += reward;
          musicState.solvedCurrent = true;
          stopMusicPlayback();
          soundFX.win();
          triggerConfetti(70);
          renderMusicScoreboard();
          revealCurrentSongAnswer(`👑 主持人判定：${musicState.teams[idx].name} 猜中得分 ＋${reward} 分！`);
        });
      });
      $('btn-host-wrong-extend')?.addEventListener('click', () => {
        soundFX.no();
        playGrowingClip(false);
      });
    }
  }

  function setBlindMediaSession(song = null, revealed = false) {
    if (!('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
    try {
      if (revealed && song) {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: song.title,
          artist: song.artist,
          album: '派對遊戲盒｜前奏猜歌',
          artwork: song.artwork ? [{ src: song.artwork, sizes: '300x300', type: 'image/jpeg' }] : []
        });
      } else {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: '🎧 神秘猜歌題目（猜出前保密！）',
          artist: '派對遊戲盒',
          album: '猜猜這是哪一首歌？'
        });
      }
    } catch {
      // ignore
    }
  }

  function revealCurrentSongAnswer(customHeader = '') {
    stopMusicPlayback();
    const s = currentSong();
    if (!s) return;
    musicState.solvedCurrent = true;
    setBlindMediaSession(s, true);
    $('music-era-badge').textContent = s.eraLabel || (s.era === 'classic' ? '📻 華語經典老歌' : '🔥 抖音／流行新歌');

    // 呈現精美專輯封面與真相舞台（無 YouTube 版權內嵌錯誤！）
    const mount = $('yt-player-mount');
    if (mount && s.previewUrl) {
      mount.innerHTML = `
        <div class="album-reveal-stage">
          ${s.artwork ? `<img src="${escapeHtml(s.artwork)}" alt="${escapeHtml(s.title)}" class="album-reveal-cover" />` : '<div class="album-reveal-fallback">🎵</div>'}
          <div class="album-reveal-meta">
            <span class="badge-pill">${escapeHtml(s.eraLabel || '精選金曲')}</span>
            <strong>${escapeHtml(s.title)}</strong>
            <small>${escapeHtml(s.artist)}（${escapeHtml(s.year)}）</small>
          </div>
        </div>
      `;
    }
    $('yt-curtain').classList.add('revealed');

    const ytLink = s.ytId
      ? `https://www.youtube.com/watch?v=${encodeURIComponent(s.ytId)}`
      : `https://www.youtube.com/results?search_query=${encodeURIComponent(`${s.artist} ${s.title}`)}`;

    const box = $('music-answer-box');
    box.innerHTML = `
      ${customHeader ? `<div style="margin-bottom:6px;color:var(--success);font-weight:900;">${escapeHtml(customHeader)}</div>` : ''}
      <div style="font-size:1.12rem;font-weight:900;">🎉 正解：${escapeHtml(s.artist)}《${escapeHtml(s.title)}》（${escapeHtml(s.year)}）</div>
      <div style="margin-top:6px;">🎤 <strong>接力下一句：</strong>${escapeHtml(s.lyricAnswer)}</div>
      <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn btn-sm btn-primary" id="btn-music-play-full">🎵 播 30 秒高潮大合唱</button>
        <a href="${ytLink}" target="_blank" rel="noopener" class="btn btn-sm btn-outline" style="text-decoration:none;">🔗 YouTube 看完整 MV</a>
      </div>
    `;
    box.classList.remove('hidden');
    $('btn-music-play-full')?.addEventListener('click', () => {
      playSongSnippet(0, 30, true);
    });
  }

  function renderCurrentSong() {
    stopMusicPlayback();
    const song = currentSong();
    if (!song) return;
    musicState.clipStepIdx = 0;
    musicState.lastPlayedStepIdx = 0;
    musicState.solvedCurrent = false;
    musicState.hostSecretVisible = false;
    setBlindMediaSession(null, false);

    // 徹底清除上一首舞台與解答資訊，確保猜出前零歌曲資訊外洩！
    const mount = $('yt-player-mount');
    if (mount && song.previewUrl) mount.innerHTML = '';

    $('music-era-badge').textContent = '🔒 神秘曲目（猜出後揭曉）';
    $('music-round-num').textContent = `第 ${musicState.index + 1} / ${musicState.deck.length} 首`;
    $('yt-curtain').classList.remove('revealed');
    $('yt-curtain-status').textContent = '🎧 零廣告高音質盲聽就緒！按下方從 3 秒越播越長';
    $('yt-countdown-pill').textContent = '3.0 秒';
    $('music-hint-box').innerHTML = '';
    $('music-hint-box').classList.add('hidden');
    $('music-lyric-box').innerHTML = '';
    $('music-lyric-box').classList.add('hidden');
    $('music-answer-box').innerHTML = '';
    $('music-answer-box').classList.add('hidden');

    const guessInp = $('input-music-guess');
    if (guessInp) guessInp.value = '';
    const fb = $('music-guess-feedback');
    if (fb) {
      fb.className = 'music-guess-feedback';
      fb.textContent = '💡 輸入歌名按送出！猜錯可繼續延長秒數越播越長，越早猜中加分越高（3秒 +3分 / 6秒 +2分 / 其他 +1分）！';
    }

    renderMusicEscalateUI();
    renderMusicJudgePanels();
  }

  async function ensureYtPlayer(song) {
    const YT = await loadYoutubeApi();
    if (musicState.ytPlayer) return musicState.ytPlayer;
    return new Promise((resolve) => {
      const mount = $('yt-player-mount');
      if (mount) mount.innerHTML = '';
      musicState.ytPlayer = new YT.Player('yt-player-mount', {
        height: '100%',
        width: '100%',
        videoId: song.ytId,
        playerVars: {
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          controls: 1,
          origin: window.location.origin
        },
        events: {
          onReady: () => {
            musicState.ytReady = true;
            resolve(musicState.ytPlayer);
          },
          onStateChange: (ev) => {
            if (ev.data === YT.PlayerState.PLAYING && musicState.pendingPlay) {
              const { durationMs } = musicState.pendingPlay;
              musicState.pendingPlay = null;
              startClipAutoStop(durationMs);
            }
          },
          onError: async () => {
            // 若手動貼上的 YouTube 影片受版權內嵌封鎖，自動即時透過 iTunes 找無版權限制的高音質試聽音檔救援！
            stopMusicPlayback();
            const cur = currentSong();
            $('yt-curtain-status').textContent = '🔄 偵測到 YouTube 內嵌限制，正在自動切換無限制高音質音源…';
            const rescued = await searchItunesJsonp(`${cur.artist} ${cur.title}`, 2);
            if (rescued.length && rescued[0].previewUrl) {
              cur.previewUrl = rescued[0].previewUrl;
              cur.artwork = rescued[0].artwork || cur.artwork;
              showToast('✨ 已自動切換為免版權限制的高音質音源！');
              playSongSnippet(0, CLIP_STEPS[musicState.lastPlayedStepIdx] || 6);
            } else {
              $('yt-curtain-status').textContent = '⚠️ 此首自訂 YouTube 受版權限制，請點「下一首」或直接點「YouTube 開啟」';
            }
          }
        }
      });
    });
  }

  function startClipAutoStop(durationMs, isContinuousAudio = false) {
    clearTimeout(musicState.stopClipTimer);
    clearInterval(musicState.clipCountdownTimer);
    const startTs = Date.now();
    $('yt-wave')?.classList.add('playing');

    if (!Number.isFinite(durationMs)) {
      $('yt-curtain-status').textContent = '♾️ 持續播放中！猜出來直接輸入歌名或按搶答鈴！';
      $('yt-countdown-pill').textContent = '♾️ 播到猜出';
      return;
    }

    const totalSec = Math.round(durationMs / 1000);
    $('yt-curtain-status').textContent = isContinuousAudio
      ? '🎶 正在播放 30 秒高音質原曲大合唱！'
      : `🎵 正在播放 ${totalSec} 秒高音質原曲，專心聽！`;

    musicState.clipCountdownTimer = setInterval(() => {
      const remain = Math.max(0, (durationMs - (Date.now() - startTs)) / 1000);
      $('yt-countdown-pill').textContent = `${remain.toFixed(1)} 秒`;
      if (remain <= 0) clearInterval(musicState.clipCountdownTimer);
    }, 80);

    musicState.stopClipTimer = setTimeout(() => {
      stopMusicPlayback();
      if (!isContinuousAudio) soundFX.timeUp();
      const nextSec = CLIP_STEPS[Math.min(musicState.clipStepIdx, CLIP_STEPS.length - 1)];
      const nextTxt = nextSec === Infinity ? '播到猜出' : `延長播 ${nextSec} 秒`;
      $('yt-countdown-pill').textContent = `⏱️ ${totalSec} 秒結束！`;
      $('yt-curtain-status').textContent = isContinuousAudio
        ? '🎵 播放完畢！按「下一首 ⏭️」繼續挑戰！'
        : `🚨 猜到了嗎？還沒猜出可點「▶ ${nextTxt}」！`;
    }, durationMs);
  }

  async function playSongSnippet(startSec, durationSec, isFullRevealPlay = false) {
    const song = currentSong();
    if (!song) return;
    stopMusicPlayback();
    soundFX.setVideoDucking(true);
    const durationMs = Number.isFinite(durationSec) ? durationSec * 1000 : Infinity;

    // 優先使用 100% 無廣告、零版權內嵌封鎖的官方 30 秒高音質音檔 (.m4a)！
    if (song.previewUrl) {
      const audio = ensureAudioEl();
      audio.loop = !Number.isFinite(durationSec);
      const safeStart = Math.min(18, Math.max(0, startSec));
      $('yt-curtain-status').textContent = '⏳ 正在載入高音質原曲…';
      $('yt-countdown-pill').textContent = Number.isFinite(durationSec) ? `${durationSec.toFixed(1)} 秒` : '♾️ 播到猜出';

      try {
        if (audio.src !== song.previewUrl) {
          audio.src = song.previewUrl;
          audio.load();
        }
        setBlindMediaSession(song, isFullRevealPlay || musicState.solvedCurrent);
        const beginPlay = () => {
          try {
            audio.currentTime = safeStart;
          } catch {
            // Safari 若尚未載入 metadata 則於 playing 後 seek
          }
          const p = audio.play();
          if (p && typeof p.then === 'function') {
            p.then(() => {
              if (safeStart > 0 && Math.abs(audio.currentTime - safeStart) > 1) {
                try { audio.currentTime = safeStart; } catch {}
              }
              startClipAutoStop(durationMs, isFullRevealPlay);
            }).catch(() => {
              soundFX.setVideoDucking(false);
              $('yt-curtain-status').textContent = '⚠️ 請再點一次播放按鈕以啟動手機音訊！';
            });
          } else {
            startClipAutoStop(durationMs, isFullRevealPlay);
          }
        };

        if (audio.readyState >= 1) {
          beginPlay();
        } else {
          audio.onloadedmetadata = () => {
            audio.onloadedmetadata = null;
            beginPlay();
          };
          audio.onerror = () => {
            audio.onerror = null;
            soundFX.setVideoDucking(false);
            $('yt-curtain-status').textContent = '⚠️ 音檔載入暫時逾時，請確認網路或按下一首！';
          };
        }
      } catch {
        soundFX.setVideoDucking(false);
        showToast('音訊播放失敗，請再點一次試試！');
      }
      return;
    }

    // 後備：手動貼上的純 YouTube 連結（若遇版權封鎖會在 onError 自動搜 iTunes 救援！）
    $('yt-curtain-status').textContent = '⏳ 正在載入 YouTube 音訊…';
    $('yt-countdown-pill').textContent = Number.isFinite(durationSec) ? `${durationSec.toFixed(1)} 秒` : '♾️ 播到猜出';
    try {
      const player = await ensureYtPlayer(song);
      musicState.pendingPlay = { durationMs };
      player.loadVideoById({ videoId: song.ytId, startSeconds: startSec });
      player.playVideo();
      setTimeout(() => {
        if (musicState.pendingPlay) {
          const { durationMs: ms } = musicState.pendingPlay;
          musicState.pendingPlay = null;
          startClipAutoStop(ms, isFullRevealPlay);
        }
      }, 2800);
    } catch {
      showToast('播放器載入失敗，請確認網路連線！');
      soundFX.setVideoDucking(false);
    }
  }

  function playGrowingClip(fromChorus = false, isReplay = false) {
    const song = currentSong();
    if (!song) return;
    const stepToPlay = isReplay
      ? musicState.lastPlayedStepIdx
      : Math.min(musicState.clipStepIdx, CLIP_STEPS.length - 1);
    const durationSec = CLIP_STEPS[stepToPlay];
    musicState.lastPlayedStepIdx = stepToPlay;
    if (!isReplay && musicState.clipStepIdx < CLIP_STEPS.length - 1) {
      musicState.clipStepIdx += 1;
    }
    renderMusicEscalateUI();
    renderMusicJudgePanels();
    // 對於 30 秒原曲音檔：前段從 0 秒播起，跳後段高潮從 12 秒播起！
    const startAt = song.previewUrl
      ? (fromChorus ? 12 : 0)
      : (fromChorus ? (song.chorusStart || 45) : (song.introStart || 0));
    playSongSnippet(startAt, durationSec, false);
  }

  function openAddSongModal() {
    openActionModal(
      '➕ 手動加入歌曲（支援直接搜尋零版權限制！）',
      `
      <div class="action-form-stack">
        <div class="host-secret-card" style="margin-bottom:4px;">
          <strong style="display:block;margin-bottom:6px;">🔍 方法一（最推薦・零版權內嵌限制）：搜尋歌名一鍵加入</strong>
          <div class="inline-add-form">
            <input type="text" class="action-input" id="itunes-search-input" placeholder="輸入歌名或歌手（如：周杰倫 晴天、田馥甄 小幸運）" />
            <button type="button" class="btn btn-sm btn-primary" id="btn-itunes-search">🔍 搜尋</button>
          </div>
          <div id="itunes-search-results" class="custom-words-list" style="margin-top:8px;max-height:190px;overflow-y:auto;"></div>
        </div>

        <details class="accordion" style="margin-top:2px;">
          <summary>🎬 方法二：手動貼上 YouTube 網址加入</summary>
          <form class="action-form-stack" id="form-add-yt-song" style="margin-top:10px;">
            <label>YouTube 網址或影片 ID（必填）
              <input type="text" class="action-input" id="yt-in-url" placeholder="貼上 https://youtu.be/... 或 youtube.com/watch?v=..." required />
            </label>
            <label>歌名（必填）
              <input type="text" class="action-input" id="yt-in-title" placeholder="例如：愛拼才會贏" maxlength="30" required />
            </label>
            <label>歌手名稱（必填）
              <input type="text" class="action-input" id="yt-in-artist" placeholder="例如：葉啟田" maxlength="24" required />
            </label>
            <label>歌單分類＆適合年齡層
              <select class="action-select" id="yt-in-age">
                <option value="senior|classic">📻 華語經典老歌（50歲＋懷舊）</option>
                <option value="parent|classic">📻 華語經典老歌（30–50歲千禧）</option>
                <option value="youth|modern">🔥 流行新歌（18–30歲潮流）</option>
                <option value="kids|modern">🔥 抖音洗腦新歌（18歲以下）</option>
              </select>
            </label>
            <label>🎤 歌詞接力上半句（選填）
              <input type="text" class="action-input" id="yt-in-lprompt" placeholder="例如：三分天註定，七分靠打拼……" />
            </label>
            <label>🎤 歌詞接力正解下一句（選填）
              <input type="text" class="action-input" id="yt-in-lanswer" placeholder="例如：愛拼才會贏！" />
            </label>
            <button type="submit" class="btn btn-primary btn-block">💾 儲存並加入歌單</button>
          </form>
        </details>
      </div>
      `
    );

    const doSearch = async () => {
      const term = $('itunes-search-input').value.trim();
      if (!term) return;
      const box = $('itunes-search-results');
      box.innerHTML = '<small>⏳ 正在搜尋正版高音質試聽音源…</small>';
      const hits = await searchItunesJsonp(term, 6);
      if (!hits.length) {
        box.innerHTML = '<small style="color:var(--danger)">找不到符合的試聽歌曲，請換個關鍵字試試！</small>';
        return;
      }
      box.innerHTML = hits
        .map(
          (h, idx) => `
        <div class="custom-word-item">
          <div style="display:flex;align-items:center;gap:8px;min-width:0;">
            ${h.artwork ? `<img src="${escapeHtml(h.artwork)}" alt="" style="width:36px;height:36px;border-radius:8px;flex-shrink:0;" />` : ''}
            <div style="min-width:0;">
              <strong style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(h.title)}</strong>
              <small style="color:var(--text-muted)">${escapeHtml(h.artist)} (${escapeHtml(h.year)})</small>
            </div>
          </div>
          <button type="button" class="btn btn-sm btn-accent" data-add-itunes="${idx}">＋加入</button>
        </div>`
        )
        .join('');
      box.querySelectorAll('[data-add-itunes]').forEach((b) => {
        b.addEventListener('click', () => {
          const picked = hits[Number(b.dataset.addItunes)];
          const yr = parseInt(picked.year, 10) || 2020;
          const isClassic = yr < 2012;
          const newSong = {
            id: 'custom_' + Date.now(),
            isCustom: true,
            era: isClassic ? 'classic' : 'modern',
            ageGroup: yr < 2000 ? 'senior' : yr < 2012 ? 'parent' : yr < 2021 ? 'youth' : 'kids',
            vibe: 'all',
            eraLabel: isClassic ? '✨ 自訂老歌' : '✨ 自訂新歌',
            title: picked.title,
            artist: picked.artist,
            year: picked.year,
            previewUrl: picked.previewUrl,
            artwork: picked.artwork,
            ytId: '',
            introStart: 0,
            chorusStart: 12,
            hint: `手動搜尋加入的金曲（${picked.artist}・${Array.from(picked.title).length} 字歌名）`,
            lyricPrompt: '（本曲為手動搜尋加入，請直接聽旋律搶答歌名！）',
            lyricAnswer: `${picked.artist}《${picked.title}》`
          };
          const customs = loadCustomSongs();
          customs.unshift(newSong);
          saveCustomSongs(customs);
          soundFX.win();
          closeActionModal();
          buildMusicDeck();
          showToast(`✨ 已加入《${newSong.title}》（零廣告無版權封鎖音源）！`);
        });
      });
    };

    $('btn-itunes-search').addEventListener('click', doSearch);
    $('itunes-search-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); doSearch(); }
    });

    $('form-add-yt-song').addEventListener('submit', async (e) => {
      e.preventDefault();
      const ytId = extractYoutubeId($('yt-in-url').value);
      if (!ytId) {
        showToast('無法解析 YouTube 網址，請確認連結格式！');
        return;
      }
      const [ageGroup, era] = $('yt-in-age').value.split('|');
      const title = $('yt-in-title').value.trim();
      const artist = $('yt-in-artist').value.trim();
      // 順手嘗試搜尋 iTunes 無版權封鎖音檔一起綁定，保證 100% 播得出來！
      const rescued = await searchItunesJsonp(`${artist} ${title}`, 1);
      const newSong = {
        id: 'custom_' + Date.now(),
        isCustom: true,
        era,
        ageGroup,
        vibe: 'all',
        eraLabel: era === 'classic' ? '✨ 自訂老歌' : '✨ 自訂新歌',
        title,
        artist,
        year: '自訂',
        ytId,
        previewUrl: rescued[0]?.previewUrl || '',
        artwork: rescued[0]?.artwork || '',
        introStart: 0,
        chorusStart: 35,
        hint: `手動加入的自訂金曲（${Array.from(title).length} 字歌名）`,
        lyricPrompt: $('yt-in-lprompt').value.trim() || '（本曲未填歌詞接力題，直接聽前奏猜歌！）',
        lyricAnswer: $('yt-in-lanswer').value.trim() || `${artist}《${title}》`
      };
      const customs = loadCustomSongs();
      customs.unshift(newSong);
      saveCustomSongs(customs);
      soundFX.win();
      closeActionModal();
      buildMusicDeck();
      showToast(`已成功加入《${newSong.title}》到歌單！`);
    });
  }

  function openManageSongsModal() {
    const all = getAllSongs();
    const customs = loadCustomSongs();
    const html = `
      <p class="modal-sub">目前共有 <strong>${all.length}</strong> 首歌（內建 ${BUILTIN_SONGS.length} 首 ＋ 手動自訂 ${customs.length} 首）。點歌名可直接切換到該首！</p>
      <div class="custom-words-list" style="max-height: 46dvh; overflow-y: auto;">
        ${all
          .map(
            (s) => `
          <div class="custom-word-item">
            <div>
              <strong>${escapeHtml(s.title)}</strong> — <small>${escapeHtml(s.artist)}</small>
              <div><small style="color:var(--text-muted)">${escapeHtml(s.eraLabel)}</small></div>
            </div>
            <div style="display:flex;gap:6px;">
              <button type="button" class="chip-btn" data-jump-song="${s.id}">選這首</button>
              ${s.isCustom ? `<button type="button" class="text-btn danger-text" data-del-song="${s.id}">刪除</button>` : ''}
            </div>
          </div>`
          )
          .join('')}
      </div>
    `;
    openActionModal('📋 全部歌單列表', html);
    const body = $('action-modal-body');
    body.querySelectorAll('[data-jump-song]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = musicState.deck.findIndex((s) => s.id === b.dataset.jumpSong);
        if (idx >= 0) {
          musicState.index = idx;
          renderCurrentSong();
          closeActionModal();
          showToast('已切換到指定歌曲（盲聽遮罩已蓋好）');
        }
      });
    });
    body.querySelectorAll('[data-del-song]').forEach((b) => {
      b.addEventListener('click', () => {
        const next = loadCustomSongs().filter((s) => s.id !== b.dataset.delSong);
        saveCustomSongs(next);
        buildMusicDeck();
        openManageSongsModal();
        showToast('已刪除自訂歌曲');
      });
    });
  }

  // 入房專屬：請加入房間的玩家提供「年齡層＆性別」以客製化猜歌曲目！
  function openMusicProfileCheckin(room) {
    openActionModal(
      '🎂 入房報到：提供年齡與性別設計歌單',
      `
      <form class="action-form-stack" id="form-music-checkin">
        <p class="modal-sub">歡迎加入猜歌房間 <strong class="mono-accent">${room.code}</strong>！填寫你的年齡層與性別，系統會幫你量身設計最對味的歌單與搶答稱號！</p>
        <label>你的暱稱（搶答時顯示）
          <input type="text" class="action-input" id="mc-name" placeholder="例如：阿明、媽媽、小美" maxlength="12" required />
        </label>
        <label>你的年齡層
          <select class="action-select" id="mc-age">
            <option value="senior">👴 50歲以上（懷舊經典派）</option>
            <option value="parent" selected>👨‍👩‍👧 30–50歲（千禧 KTV 派）</option>
            <option value="youth">🧑 18–30歲（流行樂團派）</option>
            <option value="kids">🧒 18歲以下（抖音洗腦派）</option>
          </select>
        </label>
        <label>性別（調整抒情／熱血比例）
          <select class="action-select" id="mc-gender">
            <option value="mix">🌈 不拘／綜合平衡</option>
            <option value="female">♀️ 女生（多一點抒情／甜歌）</option>
            <option value="male">♂️ 男生（多一點搖滾／熱血）</option>
          </select>
        </label>
        <button type="submit" class="btn btn-primary btn-block">🎤 完成報到，套用專屬歌單！</button>
      </form>
      `
    );

    $('form-music-checkin').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('mc-name').value.trim() || '神秘歌王';
      const age = $('mc-age').value;
      const gender = $('mc-gender').value;
      musicState.myProfile = { name, age, gender };
      if (!musicState.selectedAges.includes(age)) musicState.selectedAges.push(age);
      musicState.genderPref = gender;
      musicState.mode = 'custom_age';
      syncMusicModeTabs();
      renderMusicAgeChips();
      $('music-gender-pick').querySelectorAll('button').forEach((b) => {
        b.classList.toggle('active', b.dataset.gender === gender);
      });
      buildMusicDeck(room.seed);
      closeActionModal();
      soundFX.win();
      showToast(`歡迎 ${name}！已依你的年齡層與性別客製化歌單！`);
    });
  }

  function setupMusicGame() {
    renderMusicAgeChips();
    renderMusicScoreboard();
    buildMusicDeck();

    const refreshMusicRoomBar = () =>
      renderRoomBar('music', 'music-room-bar', {
        getCreateOpts: () => ({
          playerCount: Math.max(2, musicState.teams.length),
          modeOpt:
            (musicState.mode === 'alternate' ? 0 : musicState.mode === 'random' ? 1 : 2) |
            (musicState.judgeMode === 'host' ? 4 : 0)
        }),
        onRoundChange: (room) => {
          musicState.index = (room.round - 1) % Math.max(1, musicState.deck.length);
          renderCurrentSong();
        }
      });
    refreshMusicRoomBar();

    $('music-mode-tabs').querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundFX.click();
        musicState.mode = btn.dataset.mmode;
        syncMusicModeTabs();
        buildMusicDeck(activeRooms.music ? activeRooms.music.seed : null);
      });
    });

    $('music-judge-tabs').querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundFX.click();
        musicState.judgeMode = btn.dataset.mjudge;
        musicState.hostSecretVisible = false;
        renderMusicJudgePanels();
        showToast(
          musicState.judgeMode === 'host'
            ? '👑 已切換「有主持人模式」：主持人可偷看謎底判定得分！'
            : '🤖 已切換「無主持人模式」：全場直接輸入歌名自動判定！'
        );
      });
    });

    $('btn-music-host-peek').addEventListener('click', () => {
      soundFX.flip();
      musicState.hostSecretVisible = !musicState.hostSecretVisible;
      renderMusicJudgePanels();
    });

    // 無主持人模式：輸入歌名自動比對判定！
    $('form-music-guess').addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = $('input-music-guess');
      const guess = inp.value.trim();
      if (!guess) return;
      const song = currentSong();
      const fb = $('music-guess-feedback');

      if (isSongTitleMatch(guess, song)) {
        const pts = getCurrentRewardPoints();
        musicState.solvedCurrent = true;
        // 優先幫目前第一隊（或入房者所屬隊伍）自動加分，同時提示可點計分板微調
        if (musicState.teams.length) {
          musicState.teams[0].score += pts;
          renderMusicScoreboard();
        }
        soundFX.win();
        triggerConfetti(90);
        const who = musicState.myProfile ? `【${musicState.myProfile.name}】` : '神耳玩家';
        fb.className = 'music-guess-feedback ok';
        fb.textContent = `🎉 恭喜 ${who} 猜對《${song.title}》！獲得神耳加分 ＋${pts} 分！（可在左側計分板指定給對應隊伍）`;
        inp.value = '';
        revealCurrentSongAnswer(`🎯 ${who} 輸入「${guess}」精準命中 ＋${pts} 分！`);
      } else {
        soundFX.no();
        const nextSec = CLIP_STEPS[Math.min(musicState.clipStepIdx, CLIP_STEPS.length - 1)];
        const nextHint = nextSec === Infinity ? '♾️ 無上限播到猜出' : `▶ 延長播 ${nextSec} 秒`;
        fb.className = 'music-guess-feedback wrong';
        fb.textContent = `❌ 「${guess}」還沒猜中喔！快按「${nextHint}」繼續聽（真的猜不出可點「💡 看線索」）！`;
        inp.select();
      }
    });

    $('music-gender-pick').querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundFX.click();
        musicState.genderPref = btn.dataset.gender;
        musicState.mode = 'custom_age';
        syncMusicModeTabs();
        $('music-gender-pick').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
        buildMusicDeck(activeRooms.music ? activeRooms.music.seed : null);
      });
    });

    $('btn-music-team-minus').addEventListener('click', () => {
      if (musicState.teams.length <= 2) return;
      soundFX.click();
      musicState.teams.pop();
      renderMusicScoreboard();
      renderMusicJudgePanels();
    });
    $('btn-music-team-plus').addEventListener('click', () => {
      if (musicState.teams.length >= 8) return;
      soundFX.click();
      musicState.teams.push({ name: `第 ${musicState.teams.length + 1} 隊`, score: 0 });
      renderMusicScoreboard();
      renderMusicJudgePanels();
    });

    $('btn-music-add-song').addEventListener('click', () => { soundFX.click(); openAddSongModal(); });
    $('btn-music-manage-songs').addEventListener('click', () => {
      soundFX.click();
      if (!musicState.solvedCurrent && musicState.judgeMode === 'hostless') {
        openActionModal(
          '🔒 防劇透提醒',
          `<div class="action-center">
            <div class="action-big-emoji">🙈</div>
            <p>目前本題還沒猜出來喔！打開全部歌單列表可能會看到歌名劇透，確定要查看嗎？</p>
            <div class="action-btn-stack">
              <button type="button" class="btn btn-primary" id="btn-cancel-open-list">先不要，繼續盲聽猜歌！</button>
              <button type="button" class="btn btn-outline" id="btn-confirm-open-list">我只是要管理歌單，確定開啟</button>
            </div>
          </div>`
        );
        $('btn-cancel-open-list').addEventListener('click', closeActionModal);
        $('btn-confirm-open-list').addEventListener('click', () => { closeActionModal(); openManageSongsModal(); });
        return;
      }
      openManageSongsModal();
    });

    $('btn-play-grow').addEventListener('click', () => playGrowingClip(false, false));
    $('btn-play-chorus-3s').addEventListener('click', () => playGrowingClip(true, false));
    $('btn-play-replay').addEventListener('click', () => playGrowingClip(false, true));
    $('btn-music-stop').addEventListener('click', () => { soundFX.click(); stopMusicPlayback(); });

    $('btn-music-hint').addEventListener('click', () => {
      soundFX.hint();
      const s = currentSong();
      const box = $('music-hint-box');
      box.innerHTML = `<strong>💡 線索提示（${escapeHtml(s.year)} 年）：</strong>${escapeHtml(s.hint)}`;
      box.classList.remove('hidden');
    });

    $('btn-music-lyric-mode').addEventListener('click', () => {
      soundFX.hint();
      const s = currentSong();
      const box = $('music-lyric-box');
      box.innerHTML = `
        <strong>🎤 歌詞接力出題（請接唱下一句！）：</strong>
        <p style="margin:6px 0 0; font-size:1.05rem; font-weight:900;">「${escapeHtml(s.lyricPrompt)}」</p>
      `;
      box.classList.remove('hidden');
    });

    $('btn-music-buzzer').addEventListener('click', () => {
      stopMusicPlayback();
      soundFX.buzzer();
      const btn = $('btn-music-buzzer');
      btn.classList.remove('ringing');
      void btn.offsetWidth;
      btn.classList.add('ringing');
      const who = musicState.myProfile ? `【${musicState.myProfile.name}】` : '有人';
      showToast(`🚨 叮咚！${who}搶答成功！請主持人判定答案！`);
    });

    $('btn-music-reveal').addEventListener('click', () => {
      soundFX.win();
      revealCurrentSongAnswer();
    });

    $('btn-music-next').addEventListener('click', () => {
      soundFX.click();
      musicState.index = (musicState.index + 1) % musicState.deck.length;
      if (activeRooms.music) {
        activeRooms.music.round = musicState.index + 1;
        refreshMusicRoomBar();
      }
      renderCurrentSong();
    });
  }

  /* ==========================================================================
   * GAME 3: ⚡ 默契大考驗（30 秒齊聲喊答案 + 數到三比動作）
   * ========================================================================== */
  const syncState = {
    mode: 'voice', // voice | pose
    playerCount: 4,
    score: 0,
    streak: 0,
    idx: 0,
    outcastEnabled: true,
    outcastHolder: '',
    customVoice: [],
    customPose: [],
    history: [],
    timerId: null,
    secondsLeft: 30
  };

  function getSyncPool() {
    const raw =
      syncState.mode === 'voice'
        ? [...syncState.customVoice, ...SYNC_VOICE_TOPICS]
        : [...syncState.customPose, ...SYNC_POSE_PROMPTS];
    return activeRooms.sync ? seededShuffle(raw, activeRooms.sync.seed, syncState.mode === 'voice' ? 1 : 2) : raw;
  }

  function stopSyncTimer() {
    if (syncState.timerId) {
      clearInterval(syncState.timerId);
      syncState.timerId = null;
    }
    $('sync-timer-num')?.classList.remove('urgent');
  }

  function updateSyncRank() {
    const s = syncState.score;
    let rank = '熱身暖場中…';
    if (s >= 15) rank = '👑 宇宙無敵心電感應神家族！';
    else if (s >= 10) rank = '🔥 默契滿點黃金拍檔！';
    else if (s >= 5) rank = '✨ 漸入佳境默契好家人！';
    else if (s >= 1) rank = '😄 偶爾同頻的歡樂組合！';
    $('sync-rank-box').innerHTML = `✨ 目前默契稱號：<strong>${rank}</strong>`;
  }

  function renderSyncPrompt() {
    stopSyncTimer();
    const pool = getSyncPool();
    const item = pool[syncState.idx % pool.length];
    $('sync-score').textContent = String(syncState.score);
    $('sync-streak').textContent = String(syncState.streak);
    $('sync-pcount-badge').textContent = String(syncState.playerCount);
    $('sync-p-val').textContent = String(syncState.playerCount);

    if (syncState.mode === 'voice') {
      $('sync-cat-pill').textContent = item.cat || '✨ 自訂主題';
      $('sync-pose-emoji').classList.add('hidden');
      $('sync-topic-text').textContent = item.text;
      $('sync-topic-tip').textContent = '30 秒思考！倒數結束 3-2-1 大家同時喊出一個答案，2 人以上講一樣就得分！';
      syncState.secondsLeft = 30;
      $('sync-timer-num').textContent = '30';
      $('btn-sync-start').textContent = '⏱️ 開始 30 秒倒數';
      $('btn-sync-321').textContent = '⚡ 直接 3-2-1 喊！';
    } else {
      $('sync-cat-pill').textContent = '🕺 數到三比動作';
      $('sync-pose-emoji').textContent = item.emoji || '🕺';
      $('sync-pose-emoji').classList.remove('hidden');
      $('sync-topic-text').textContent = item.text;
      $('sync-topic-tip').textContent = item.tip || '別偷看旁邊！數到三同時擺出動作，看誰最一致！';
      syncState.secondsLeft = 3;
      $('sync-timer-num').textContent = '3';
      $('btn-sync-start').textContent = '⏱️ 開始 10 秒預備';
      $('btn-sync-321').textContent = '🕺 數到三同時比！';
    }
    updateSyncRank();
  }

  function startSyncCountdown(secs) {
    stopSyncTimer();
    soundFX.unlock();
    syncState.secondsLeft = secs;
    $('sync-timer-num').textContent = String(secs);
    soundFX.countdownPulse(secs);

    syncState.timerId = setInterval(() => {
      syncState.secondsLeft -= 1;
      const n = syncState.secondsLeft;
      if (n <= 0) {
        stopSyncTimer();
        soundFX.shutter();
        soundFX.timeUp();
        $('sync-timer-num').textContent = syncState.mode === 'voice' ? '喊出來！' : '比動作！';
        showToast(syncState.mode === 'voice' ? '🗣️ 同時大喊出你們的答案！' : '🕺 同時定格擺出動作！');
      } else {
        $('sync-timer-num').textContent = String(n);
        if (n <= 5) $('sync-timer-num').classList.add('urgent');
        soundFX.countdownPulse(n);
      }
    }, 1000);
  }

  function judgeSync(points, label) {
    stopSyncTimer();
    const pool = getSyncPool();
    const item = pool[syncState.idx % pool.length];
    if (points > 0) {
      syncState.score += points;
      syncState.streak += 1;
      soundFX.win();
      if (points >= 2 || syncState.streak >= 3) triggerConfetti(60);
    } else {
      syncState.streak = 0;
      soundFX.no();
    }
    syncState.history.unshift({ topic: item.text, label });
    $('sync-history-list').innerHTML = syncState.history
      .slice(0, 12)
      .map((h) => `<div class="mini-log-item"><span>${escapeHtml(h.topic)}</span><strong>${escapeHtml(h.label)}</strong></div>`)
      .join('');

    syncState.idx += 1;
    if (activeRooms.sync) {
      activeRooms.sync.round = syncState.idx + 1;
      refreshSyncRoomBar();
    }
    renderSyncPrompt();
  }

  let refreshSyncRoomBar = () => {};
  function setupSyncGame() {
    refreshSyncRoomBar = () =>
      renderRoomBar('sync', 'sync-room-bar', {
        getCreateOpts: () => ({ playerCount: syncState.playerCount, modeOpt: syncState.mode === 'voice' ? 0 : 1 }),
        onRoundChange: (room) => {
          syncState.idx = room.round - 1;
          renderSyncPrompt();
        }
      });
    refreshSyncRoomBar();
    renderSyncPrompt();

    $('sync-mode-tabs').querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundFX.click();
        syncState.mode = btn.dataset.smode;
        $('sync-mode-tabs').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
        syncState.idx = 0;
        renderSyncPrompt();
      });
    });

    $('btn-sync-start').addEventListener('click', () => startSyncCountdown(syncState.mode === 'voice' ? 30 : 10));
    $('btn-sync-321').addEventListener('click', () => startSyncCountdown(3));
    $('btn-sync-match').addEventListener('click', () => judgeSync(1, '🎉 默契 +1'));
    $('btn-sync-perfect').addEventListener('click', () => judgeSync(2, '💯 大滿貫 +2'));
    $('btn-sync-miss').addEventListener('click', () => judgeSync(0, '😅 沒撞詞 0'));
    $('btn-sync-next').addEventListener('click', () => {
      soundFX.click();
      syncState.idx += 1;
      if (activeRooms.sync) {
        activeRooms.sync.round = syncState.idx + 1;
        refreshSyncRoomBar();
      }
      renderSyncPrompt();
    });
    $('btn-sync-reset').addEventListener('click', () => {
      soundFX.click();
      syncState.score = 0;
      syncState.streak = 0;
      syncState.outcastHolder = '';
      syncState.history = [];
      $('sync-history-list').innerHTML = '<small>已重置分數，重新開始挑戰！</small>';
      renderSyncOutcastUI();
      renderSyncPrompt();
    });

    function renderSyncOutcastUI() {
      const box = $('sync-outcast-box');
      if (!box) return;
      box.classList.toggle('hidden', !syncState.outcastEnabled);
      const status = $('sync-outcast-status');
      if (status) {
        status.innerHTML = syncState.outcastHolder
          ? `目前邊緣人勳章持有者：<strong style="color:var(--danger);">🫠 ${escapeHtml(syncState.outcastHolder)}</strong>（持有期間不能奪冠，快撞詞甩掉它！）`
          : '目前全場都很合群，還沒有人領走 🫠 邊緣人勳章！';
      }
    }
    renderSyncOutcastUI();

    $('chk-sync-outcast')?.addEventListener('change', (e) => {
      soundFX.click();
      syncState.outcastEnabled = e.target.checked;
      renderSyncOutcastUI();
    });

    $('btn-sync-set-outcast')?.addEventListener('click', () => {
      soundFX.click();
      const seatBtns = Array.from({ length: syncState.playerCount }, (_, i) => {
        const label = `${i + 1} 號玩家`;
        return `<button type="button" class="seat-btn" data-outcast-pick="${escapeHtml(label)}">🫠 ${label}</button>`;
      }).join('');
      openActionModal(
        '🫠 頒發「邊緣人勳章」',
        `<p class="modal-sub">這題誰講出了「全場唯一不一樣」的孤單答案？把邊緣人勳章掛到他頭上！</p>
        <div class="seat-grid">${seatBtns}</div>
        <form class="inline-add-form" id="form-outcast-custom" style="margin-top:10px;">
          <input type="text" id="input-outcast-name" placeholder="或直接輸入名字（如：爸爸）" maxlength="12" />
          <button type="submit" class="btn btn-sm btn-danger">掛上勳章</button>
        </form>
        ${syncState.outcastHolder ? `<button type="button" class="btn btn-outline btn-block" id="btn-outcast-clear" style="margin-top:10px;">✨ 剛撞詞成功！幫 ${escapeHtml(syncState.outcastHolder)} 甩掉勳章</button>` : ''}`
      );
      const body = $('action-modal-body');
      body.querySelectorAll('[data-outcast-pick]').forEach((b) => {
        b.addEventListener('click', () => {
          syncState.outcastHolder = b.dataset.outcastPick;
          soundFX.no();
          closeActionModal();
          renderSyncOutcastUI();
          showToast(`🫠 ${syncState.outcastHolder} 領走了「邊緣人勳章」！快靠下題撞詞甩掉！`);
        });
      });
      $('form-outcast-custom')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const nm = $('input-outcast-name').value.trim();
        if (!nm) return;
        syncState.outcastHolder = nm;
        soundFX.no();
        closeActionModal();
        renderSyncOutcastUI();
        showToast(`🫠 ${nm} 領走了「邊緣人勳章」！`);
      });
      $('btn-outcast-clear')?.addEventListener('click', () => {
        syncState.outcastHolder = '';
        soundFX.win();
        closeActionModal();
        renderSyncOutcastUI();
        showToast('✨ 恭喜成功脫離邊緣人！');
      });
    });
    $('btn-sync-p-minus').addEventListener('click', () => {
      if (syncState.playerCount <= 2) return;
      soundFX.click();
      syncState.playerCount -= 1;
      renderSyncPrompt();
    });
    $('btn-sync-p-plus').addEventListener('click', () => {
      if (syncState.playerCount >= 16) return;
      soundFX.click();
      syncState.playerCount += 1;
      renderSyncPrompt();
    });
    $('form-sync-custom').addEventListener('submit', (e) => {
      e.preventDefault();
      const val = $('input-sync-custom').value.trim();
      if (!val) return;
      soundFX.hint();
      if (syncState.mode === 'voice') {
        syncState.customVoice.unshift({ cat: '✨ 我們家自訂', text: val });
      } else {
        syncState.customPose.unshift({ emoji: '✨', text: val, tip: '自訂動作題！3-2-1 同時比！' });
      }
      $('input-sync-custom').value = '';
      syncState.idx = 0;
      renderSyncPrompt();
      showToast(`已新增並切到自訂題「${val}」！`);
    });
  }

  /* ==========================================================================
   * GAME 4: 💣 終極密碼（1～100 / 1～500 + 輸家任務抽籤）
   * ========================================================================== */
  const bombState = {
    hostMode: 'hostless', // hostless (電腦隨機抽密碼) | host (真人主持自訂密碼)
    itemsEnabled: true, // 新增：🃏 道具卡模式（迴轉／指定／跳過／偷看）
    direction: 1, // 1 = 順時針, -1 = 逆時針
    playerItems: [], // 每個座號擁有的道具卡陣列
    maxNum: 100,
    low: 1,
    high: 100,
    secret: 50,
    playerCount: 4,
    names: ['1 號', '2 號', '3 號', '4 號'],
    turnIdx: 0,
    exploded: false,
    logs: []
  };

  function dealBombItems() {
    bombState.playerItems = Array.from({ length: 16 }, () => {
      const shuffled = [...BOMB_ITEM_CARDS].sort(() => Math.random() - 0.5);
      return [shuffled[0], shuffled[1]];
    });
  }

  function advanceBombTurn(step = 1) {
    const n = bombState.playerCount;
    bombState.turnIdx = ((bombState.turnIdx + bombState.direction * step) % n + n) % n;
  }

  function resetBombRound(seedOverride = null, roundNum = 1) {
    bombState.low = 1;
    bombState.high = bombState.maxNum;
    bombState.turnIdx = 0;
    bombState.direction = 1;
    bombState.exploded = false;
    bombState.logs = [];
    dealBombItems();
    if (seedOverride !== null) {
      const nums = Array.from({ length: bombState.maxNum - 2 }, (_, i) => i + 2);
      const shuffled = seededShuffle(nums, seedOverride, roundNum * 17);
      bombState.secret = shuffled[0];
    } else {
      bombState.secret = Math.floor(Math.random() * (bombState.maxNum - 2)) + 2;
    }
    $('bomb-exploded-box').classList.add('hidden');
    $('form-bomb-guess').classList.remove('hidden');
    $('bomb-stage-card').classList.remove('exploded');
    $('bomb-icon').textContent = '💣';
    $('bomb-icon').classList.remove('tense');
    $('bomb-penalty-card').textContent = '點擊下方抽輸家任務（倒飲料／快問快答／小挑戰）！';
    renderBombUI();
  }

  function renderBombPlayersGrid() {
    while (bombState.names.length < bombState.playerCount) {
      bombState.names.push(`${bombState.names.length + 1} 號`);
    }
    $('bomb-p-val').textContent = String(bombState.playerCount);
    const grid = $('bomb-players-grid');
    grid.innerHTML = Array.from({ length: bombState.playerCount }, (_, i) => `
      <div class="name-input-wrap">
        <span>#${i + 1}</span>
        <input type="text" value="${escapeHtml(bombState.names[i])}" data-bname="${i}" maxlength="10" />
      </div>`).join('');
    grid.querySelectorAll('input').forEach((inp) => {
      inp.addEventListener('input', () => {
        bombState.names[Number(inp.dataset.bname)] = inp.value || `${Number(inp.dataset.bname) + 1} 號`;
        renderBombUI();
      });
    });
  }

  function renderBombUI() {
    const curSlot = bombState.turnIdx % bombState.playerCount;
    const curName = bombState.names[curSlot] || `${curSlot + 1} 號`;
    const dirLabel = bombState.direction === 1 ? '↻ 順時針' : '↺ 逆時針';
    $('bomb-turn-badge').textContent = bombState.exploded ? '💥 炸彈已引爆！' : `輪到：${curName}（${dirLabel}）`;
    $('bomb-low').textContent = String(bombState.low);
    $('bomb-high').textContent = String(bombState.high);

    const span = Math.max(1, bombState.high - bombState.low);
    const leftPct = ((bombState.low - 1) / (bombState.maxNum - 1)) * 100;
    const widthPct = Math.max(4, (span / (bombState.maxNum - 1)) * 100);
    $('bomb-meter-fill').style.left = `${leftPct}%`;
    $('bomb-meter-fill').style.width = `${widthPct}%`;

    if (!bombState.exploded) {
      if (span <= 8) {
        $('bomb-icon').classList.add('tense');
        $('bomb-status-msg').textContent = `⚠️ 超危險！安全空間只剩 ${span - 1} 個數字，心跳加速中！`;
      } else {
        $('bomb-status-msg').textContent = `請猜 ${bombState.low} 到 ${bombState.high} 之間的數字（不含頭尾喔）`;
      }
      const inp = $('input-bomb-num');
      inp.min = String(bombState.low + 1);
      inp.max = String(bombState.high - 1);
      inp.placeholder = `${bombState.low + 1} ~ ${bombState.high - 1}`;
    }

    // 渲染目前輪到玩家的「🃏 終極密碼道具卡」
    const itemBox = $('bomb-items-box');
    const itemList = $('bomb-items-list');
    if (itemBox && itemList) {
      const showItems = bombState.itemsEnabled && !bombState.exploded;
      itemBox.classList.toggle('hidden', !showItems);
      if (showItems) {
        const cards = bombState.playerItems[curSlot] || [];
        const labelEl = $('bomb-items-owner');
        if (labelEl) labelEl.textContent = `🃏 ${curName} 的秘密道具卡（剩 ${cards.length} 張）`;
        itemList.innerHTML = cards.length
          ? cards
              .map(
                (c, idx) => `
              <button type="button" class="chip-btn accent-chip" data-use-bitem="${idx}" title="${escapeHtml(c.desc)}">
                ${c.emoji} ${c.name}
              </button>`
              )
              .join('')
          : '<small style="color:var(--text-muted)">本局道具卡已全部用光，靠實力閃炸彈啦！</small>';

        itemList.querySelectorAll('[data-use-bitem]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const cIdx = Number(btn.dataset.useBitem);
            const card = bombState.playerItems[curSlot]?.[cIdx];
            if (!card) return;
            bombState.playerItems[curSlot].splice(cIdx, 1);

            if (card.id === 'reverse') {
              bombState.direction *= -1;
              advanceBombTurn(1);
              soundFX.flip();
              bombState.logs.unshift({ who: curName, num: '🔁', res: `發動【迴轉卡】反轉順序！` });
              showToast(`🔁 ${curName} 發動迴轉卡！方向反轉！`);
              renderBombUI();
            } else if (card.id === 'skip') {
              advanceBombTurn(1);
              soundFX.hint();
              bombState.logs.unshift({ who: curName, num: '⏭️', res: `發動【跳過卡】閃過這輪！` });
              showToast(`⏭️ ${curName} 安全跳過這回合！`);
              renderBombUI();
            } else if (card.id === 'target') {
              soundFX.hint();
              const picks = Array.from({ length: bombState.playerCount }, (_, i) => {
                if (i === curSlot) return '';
                return `<button type="button" class="seat-btn" data-btarget="${i}">👉 ${escapeHtml(bombState.names[i] || `${i + 1} 號`)}</button>`;
              }).join('');
              openActionModal(
                `👉 ${curName} 發動指定卡！`,
                `<p class="modal-sub">這回合你不用猜！選一位幸運兒立刻接棒猜數字：</p><div class="seat-grid">${picks}</div>`
              );
              $('action-modal-body').querySelectorAll('[data-btarget]').forEach((tb) => {
                tb.addEventListener('click', () => {
                  const ti = Number(tb.dataset.btarget);
                  bombState.turnIdx = ti;
                  const tName = bombState.names[ti] || `${ti + 1} 號`;
                  bombState.logs.unshift({ who: curName, num: '👉', res: `發動【指定卡】點名 ${tName} 代猜！` });
                  closeActionModal();
                  soundFX.win();
                  showToast(`👉 換 ${tName} 接棒猜數字啦！`);
                  renderBombUI();
                });
              });
            } else if (card.id === 'peek') {
              soundFX.hint();
              const mid = Math.floor((bombState.low + bombState.high) / 2);
              const isUpper = bombState.secret > mid;
              const clue = isUpper
                ? `終極密碼藏在【下半大數字區：${mid + 1} ～ ${bombState.high - 1}】！`
                : `終極密碼藏在【上半小數字區：${bombState.low + 1} ～ ${mid}】！`;
              bombState.logs.unshift({ who: curName, num: '👁️', res: `偷偷使用【偷看卡】取得區間線索` });
              openActionModal(
                `👁️ ${curName} 專屬偷看線索`,
                `<div class="action-center"><div class="action-big-emoji">🔍</div><p style="font-weight:900;font-size:1.1rem;color:var(--primary);">${clue}</p><small>看完馬上按關閉，別被旁邊看到啦！</small><button type="button" class="btn btn-primary btn-block" id="btn-bpeek-ok" style="margin-top:12px;">我知道了（馬上藏起來）</button></div>`
              );
              $('btn-bpeek-ok')?.addEventListener('click', closeActionModal);
              renderBombUI();
            }
          });
        });
      }
    }

    $('bomb-log-list').innerHTML = bombState.logs.length
      ? bombState.logs.map((l) => `<div class="mini-log-item"><span>${escapeHtml(l.who)} 猜了 <strong>${l.num}</strong></span><span>${l.res}</span></div>`).join('')
      : '<small>等待第一位玩家輸入數字…</small>';
  }

  function setupBombGame() {
    renderBombPlayersGrid();
    resetBombRound();

    const refreshBombRoomBar = () =>
      renderRoomBar('bomb', 'bomb-room-bar', {
        getCreateOpts: () => ({ playerCount: bombState.playerCount, modeOpt: bombState.maxNum === 100 ? 0 : 1 }),
        onRoundChange: (room) => {
          bombState.maxNum = room.modeOpt === 1 ? 500 : 100;
          resetBombRound(room.seed, room.round);
        }
      });
    refreshBombRoomBar();

    $('bomb-host-tabs')?.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundFX.click();
        bombState.hostMode = btn.dataset.bhost;
        $('bomb-host-tabs').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
        $('bomb-host-setter').classList.toggle('hidden', bombState.hostMode !== 'host');
        if (bombState.hostMode === 'hostless') {
          resetBombRound(activeRooms.bomb ? activeRooms.bomb.seed : null, activeRooms.bomb ? activeRooms.bomb.round : 1);
          showToast('🤖 電腦主持：已由系統重新秘密抽出終極密碼，主揪一起猜！');
        } else {
          showToast('👑 真人主持：可在上方秘密輸入終極密碼陷害大家！');
        }
      });
    });

    $('form-bomb-host-secret')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const raw = parseInt($('input-bomb-host-secret').value, 10);
      if (Number.isNaN(raw) || raw <= 1 || raw >= bombState.maxNum) {
        soundFX.no();
        showToast(`請輸入 2 到 ${bombState.maxNum - 1} 之間的秘密密碼喔！`);
        return;
      }
      resetBombRound();
      bombState.secret = raw;
      $('input-bomb-host-secret').value = '';
      $('bomb-host-secret-status').textContent = `🔒 主持人自訂終極密碼已秘密鎖定（範圍 1～${bombState.maxNum}），快叫大家開始猜！`;
      soundFX.win();
      showToast('🔒 秘密終極密碼已鎖定！快開始猜數字！');
    });

    $('bomb-max-tabs').querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundFX.click();
        bombState.maxNum = Number(btn.dataset.bmax);
        $('bomb-max-tabs').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
        resetBombRound(activeRooms.bomb ? activeRooms.bomb.seed : null, activeRooms.bomb ? activeRooms.bomb.round : 1);
      });
    });

    $('chk-bomb-items')?.addEventListener('change', (e) => {
      soundFX.click();
      bombState.itemsEnabled = e.target.checked;
      renderBombUI();
      showToast(bombState.itemsEnabled ? '🃏 已開啟道具卡模式（迴轉／指定／跳過／偷看）！' : '已切回純數字經典模式');
    });

    $('btn-bomb-p-minus').addEventListener('click', () => {
      if (bombState.playerCount <= 2) return;
      soundFX.click();
      bombState.playerCount -= 1;
      renderBombPlayersGrid();
      renderBombUI();
    });
    $('btn-bomb-p-plus').addEventListener('click', () => {
      if (bombState.playerCount >= 16) return;
      soundFX.click();
      bombState.playerCount += 1;
      renderBombPlayersGrid();
      renderBombUI();
    });

    $('form-bomb-guess').addEventListener('submit', (e) => {
      e.preventDefault();
      if (bombState.exploded) return;
      const num = parseInt($('input-bomb-num').value, 10);
      if (Number.isNaN(num) || num <= bombState.low || num >= bombState.high) {
        soundFX.no();
        showToast(`請輸入 ${bombState.low + 1} 到 ${bombState.high - 1} 之間的數字喔！`);
        return;
      }
      const who = bombState.names[bombState.turnIdx % bombState.playerCount] || `${bombState.turnIdx + 1} 號`;
      $('input-bomb-num').value = '';

      if (num === bombState.secret) {
        bombState.exploded = true;
        bombState.logs.unshift({ who, num, res: '💥 踩中終極密碼！' });
        soundFX.boom();
        $('bomb-icon').textContent = '💥';
        $('bomb-stage-card').classList.add('exploded');
        $('bomb-status-msg').textContent = `終極密碼就是 ${bombState.secret}！！`;
        $('bomb-loser-title').textContent = `💥 轟！${who} 踩中終極密碼【${bombState.secret}】！`;
        $('form-bomb-guess').classList.add('hidden');
        $('bomb-exploded-box').classList.remove('hidden');
      } else {
        if (num < bombState.secret) bombState.low = num;
        else bombState.high = num;
        soundFX.click();
        bombState.logs.unshift({ who, num, res: `✅ 過關 (${bombState.low}～${bombState.high})` });
        advanceBombTurn(1);

        // 若區間已經夾死只剩終極密碼唯一一格，直接宣判下一位中雷！
        if (bombState.high - bombState.low === 2) {
          const trapped = bombState.names[bombState.turnIdx % bombState.playerCount];
          showToast(`😱 只剩唯一數字 ${bombState.secret}！${trapped} 無路可逃啦！`);
        }
      }
      renderBombUI();
    });

    $('btn-bomb-draw-penalty').addEventListener('click', () => {
      soundFX.win();
      const pick = BOMB_PENALTIES[Math.floor(Math.random() * BOMB_PENALTIES.length)];
      $('bomb-penalty-card').innerHTML = `<span class="badge-pill" style="margin-bottom:6px;">${escapeHtml(pick.type)}</span><div>${escapeHtml(pick.text)}</div>`;
    });

    const newRound = () => {
      soundFX.click();
      if (activeRooms.bomb) {
        activeRooms.bomb.round += 1;
        resetBombRound(activeRooms.bomb.seed, activeRooms.bomb.round);
        refreshBombRoomBar();
      } else {
        resetBombRound();
      }
    };
    $('btn-bomb-new-round').addEventListener('click', newRound);
    $('btn-bomb-restart').addEventListener('click', newRound);
  }

  /* ==========================================================================
   * GAME 5: 🐢 海龜湯（情境猜謎：電腦主持自動關鍵詞推理 ＋ 真人主持 ＋ 防雷筆記）
   * ========================================================================== */
  const turtleState = {
    role: 'hostless', // hostless (電腦主持自動比對線索) | host (真人主持看湯底) | player (進房純防雷筆記)
    customSoups: [],
    idx: 0,
    qCount: 0,
    hintsOpened: 0,
    answerShown: false,
    aiLogs: []
  };

  // 電腦主持智慧關鍵字比對：把使用者輸入的推理詞／問句與湯底＆提示比對，給予即時「命中／有關／無關」判定！
  function evaluateTurtleAiClue(guessRaw, soup) {
    const clean = String(guessRaw || '').trim();
    if (!clean) return { level: 'none', msg: '請先輸入你想驗證的線索或關鍵詞！' };

    const stopWords = new Set(['是', '嗎', '嗎', '的', '了', '有', '沒', '不', '在', '跟', '和', '與', '這', '那', '個', '人', '會', '被', '把', '很', '他', '她', '它', '他', '什麼', '為什麼', '請問', '是不是', '有沒有', '因為', '所以', '一個', '有關']);
    const corpusAns = soup.answer;
    const corpusHints = (soup.hints || []).join(' ');
    const fullCorpus = corpusAns + ' ' + corpusHints;

    // 抽出所有 2 字元與 3 字元詞段做比對（對繁體中文問句極度友善！）
    const stripped = clean.replace(/[？?！!，,。.\s]/g, '');
    const tokens = [];
    for (let len = 3; len >= 2; len--) {
      for (let i = 0; i <= stripped.length - len; i++) {
        const sub = stripped.slice(i, i + len);
        if (!stopWords.has(sub)) tokens.push(sub);
      }
    }
    if (stripped.length === 1 && !stopWords.has(stripped)) tokens.push(stripped);

    const matchedAns = tokens.filter((t) => corpusAns.includes(t) && !soup.surface.includes(t));
    const matchedHint = tokens.filter((t) => corpusHints.includes(t) && !soup.surface.includes(t));
    const matchedSurfaceOnly = tokens.filter((t) => fullCorpus.includes(t));

    if (matchedAns.length >= 2 || (matchedAns.length === 1 && matchedAns[0].length >= 2)) {
      const hitWord = matchedAns[0];
      return {
        level: 'hit',
        msg: `🔥 電腦主持判定：大命中！！「${hitWord}」就是核心真相的關鍵字！快繼續往這個方向拼出完整故事！`
      };
    }
    if (matchedHint.length >= 1) {
      return {
        level: 'yes',
        msg: `⭕ 電腦主持判定：方向對了！「${clean}」與隱藏線索有關喔！`
      };
    }
    if (matchedSurfaceOnly.length >= 1) {
      return {
        level: 'yes',
        msg: `⭕ 電腦主持判定：是！這點跟湯面事件有關，試著再追問更核心的原因！`
      };
    }
    return {
      level: 'no',
      msg: `❌ 電腦主持判定：無關／不是！真相裡沒有提到「${clean}」，換個腦洞方向猜看看！`
    };
  }

  function getSoupPool() {
    const all = [...turtleState.customSoups, ...TURTLE_SOUPS];
    return activeRooms.turtle ? seededShuffle(all, activeRooms.turtle.seed, 5) : all;
  }

  function renderTurtleUI() {
    const pool = getSoupPool();
    const soup = pool[((turtleState.idx % pool.length) + pool.length) % pool.length];
    $('turtle-tag').textContent = soup.tag;
    $('turtle-diff').textContent = soup.difficulty;
    $('turtle-index').textContent = `第 ${(((turtleState.idx % pool.length) + pool.length) % pool.length) + 1} / ${pool.length} 題`;
    $('turtle-title').textContent = soup.title;
    $('turtle-surface').textContent = soup.surface;
    $('turtle-q-count').textContent = String(turtleState.qCount);

    $('turtle-hostless-panel')?.classList.toggle('hidden', turtleState.role !== 'hostless');
    $('turtle-host-panel').classList.toggle('hidden', turtleState.role !== 'host');
    $('turtle-player-panel').classList.toggle('hidden', turtleState.role !== 'player');
    $('turtle-role-tabs')?.querySelectorAll('button').forEach((b) => {
      b.classList.toggle('active', b.dataset.trole === turtleState.role);
    });

    // 提示區（電腦主持與真人主持同步共用！）
    const hints = soup.hints || [];
    const hintsHtml = hints
      .slice(0, turtleState.hintsOpened)
      .map((h, i) => `<div class="hint-bubble"><strong>💡 線索 ${i + 1}：</strong>${escapeHtml(h)}</div>`)
      .join('');
    $('turtle-hints-box').innerHTML = hintsHtml;
    if ($('turtle-ai-hints-box')) $('turtle-ai-hints-box').innerHTML = hintsHtml;

    const hintBtnText = turtleState.hintsOpened >= hints.length ? '💡 提示已全開' : `💡 開提示 (${turtleState.hintsOpened}/${hints.length})`;
    $('btn-turtle-hint').disabled = turtleState.hintsOpened >= hints.length;
    $('btn-turtle-hint').textContent = hintBtnText;
    if ($('btn-turtle-ai-hint')) {
      $('btn-turtle-ai-hint').disabled = turtleState.hintsOpened >= hints.length;
      $('btn-turtle-ai-hint').textContent = hintBtnText;
    }

    const ansText = `🔐 完整湯底：${soup.answer}`;
    $('turtle-answer-text').textContent = ansText;
    $('turtle-answer-text').classList.toggle('hidden', !turtleState.answerShown);
    if ($('turtle-ai-answer-text')) {
      $('turtle-ai-answer-text').textContent = ansText;
      $('turtle-ai-answer-text').classList.toggle('hidden', !turtleState.answerShown);
    }

    if ($('turtle-ai-log')) {
      $('turtle-ai-log').innerHTML = turtleState.aiLogs.length
        ? turtleState.aiLogs
            .slice(0, 10)
            .map((l) => `<div class="mini-log-item"><span>🔍 ${escapeHtml(l.q)}</span><strong>${l.tag}</strong></div>`)
            .join('')
        : '<small>尚無驗證紀錄，試著輸入 2～4 字關鍵詞考驗電腦主持！</small>';
    }
  }

  function setupTurtleGame() {
    const refreshTurtleRoomBar = () =>
      renderRoomBar('turtle', 'turtle-room-bar', {
        getCreateOpts: () => ({ playerCount: 5, modeOpt: turtleState.role === 'host' ? 1 : 0 }),
        onRoundChange: (room) => {
          turtleState.idx = room.round - 1;
          turtleState.qCount = 0;
          turtleState.hintsOpened = 0;
          turtleState.answerShown = false;
          turtleState.aiLogs = [];
          renderTurtleUI();
        }
      });
    refreshTurtleRoomBar();
    renderTurtleUI();

    $('turtle-role-tabs').querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundFX.click();
        turtleState.role = btn.dataset.trole;
        $('turtle-role-tabs').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
        renderTurtleUI();
      });
    });

    $('turtle-host-panel').querySelectorAll('[data-tans]').forEach((btn) => {
      btn.addEventListener('click', () => {
        turtleState.qCount += 1;
        const type = btn.dataset.tans;
        const map = {
          yes: { txt: '⭕ 主持人回答：是！', fn: () => soundFX.yes() },
          no: { txt: '❌ 主持人回答：不是！', fn: () => soundFX.no() },
          irrelevant: { txt: '➖ 主持人回答：跟真相無關喔～', fn: () => soundFX.neutral() },
          close: { txt: '🔥 主持人激動表示：非常接近真相了！', fn: () => soundFX.hint() }
        };
        map[type].fn();
        $('turtle-last-reply').textContent = map[type].txt;
        $('turtle-q-count').textContent = String(turtleState.qCount);
      });
    });

    $('btn-turtle-hint').addEventListener('click', () => {
      soundFX.hint();
      turtleState.hintsOpened += 1;
      renderTurtleUI();
    });
    $('btn-turtle-ai-hint')?.addEventListener('click', () => {
      soundFX.hint();
      turtleState.hintsOpened += 1;
      renderTurtleUI();
    });

    $('btn-turtle-reveal').addEventListener('click', () => {
      soundFX.flip();
      turtleState.answerShown = !turtleState.answerShown;
      renderTurtleUI();
    });
    $('btn-turtle-ai-reveal')?.addEventListener('click', () => {
      soundFX.flip();
      turtleState.answerShown = !turtleState.answerShown;
      renderTurtleUI();
    });

    $('form-turtle-ai-guess')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = $('input-turtle-ai-guess');
      const q = inp.value.trim();
      if (!q) return;
      const pool = getSoupPool();
      const soup = pool[((turtleState.idx % pool.length) + pool.length) % pool.length];
      const res = evaluateTurtleAiClue(q, soup);
      const fb = $('turtle-ai-feedback');
      fb.textContent = res.msg;
      fb.className = `music-guess-feedback ${res.level === 'hit' || res.level === 'yes' ? 'ok' : 'wrong'}`;

      if (res.level === 'hit') {
        soundFX.win();
        turtleState.aiLogs.unshift({ q, tag: '🔥 命中核心！' });
      } else if (res.level === 'yes') {
        soundFX.yes();
        turtleState.aiLogs.unshift({ q, tag: '⭕ 有關！' });
      } else {
        soundFX.no();
        turtleState.aiLogs.unshift({ q, tag: '❌ 無關' });
      }
      inp.value = '';
      renderTurtleUI();
    });

    const moveSoup = (delta) => {
      soundFX.click();
      turtleState.idx += delta;
      turtleState.qCount = 0;
      turtleState.hintsOpened = 0;
      turtleState.answerShown = false;
      turtleState.aiLogs = [];
      $('turtle-last-reply').textContent = '已換新湯！點擊上方音效鍵回應大家～';
      if ($('turtle-ai-feedback')) {
        $('turtle-ai-feedback').className = 'music-guess-feedback';
        $('turtle-ai-feedback').textContent = '🥣 新的一碗海龜湯上桌！湯底已鎖定，輸入關鍵詞開始推理吧！';
      }
      if (activeRooms.turtle) {
        activeRooms.turtle.round = Math.max(1, turtleState.idx + 1);
        refreshTurtleRoomBar();
      }
      renderTurtleUI();
    };
    $('btn-turtle-prev').addEventListener('click', () => moveSoup(-1));
    $('btn-turtle-next').addEventListener('click', () => moveSoup(1));

    $('btn-turtle-add-custom').addEventListener('click', () => {
      soundFX.click();
      openActionModal(
        '✨ 新增自訂海龜湯',
        `
        <form class="action-form-stack" id="form-add-soup">
          <label>題目標題
            <input type="text" class="action-input" id="soup-in-title" placeholder="例如：神秘的空餅乾盒" required />
          </label>
          <label>🥣 湯面（給大家聽的簡短離奇事件）
            <textarea class="action-input" id="soup-in-surface" rows="3" required></textarea>
          </label>
          <label>🔐 湯底（完整真相解答）
            <textarea class="action-input" id="soup-in-answer" rows="3" required></textarea>
          </label>
          <button type="submit" class="btn btn-primary btn-block">加入並立刻出這題！</button>
        </form>
        `
      );
      $('form-add-soup').addEventListener('submit', (e) => {
        e.preventDefault();
        turtleState.customSoups.unshift({
          id: 'cs_' + Date.now(),
          tag: '✨ 玩家自創',
          difficulty: '★ 自訂',
          title: $('soup-in-title').value.trim(),
          surface: $('soup-in-surface').value.trim(),
          answer: $('soup-in-answer').value.trim(),
          hints: ['這題是現場出題者的腦洞，直接向主持人提問吧！']
        });
        turtleState.idx = 0;
        turtleState.qCount = 0;
        turtleState.hintsOpened = 0;
        turtleState.answerShown = false;
        closeActionModal();
        renderTurtleUI();
        showToast('自訂海龜湯已上桌！');
      });
    });
  }

  /* ==========================================================================
   * GAME 6: 🥁 節奏拍手接龍（Ｎ的倍數／逛三園 + 鼓點節拍器）
   * ========================================================================== */
  const rhythmState = {
    mode: 'multiple', // multiple | park
    forbiddenN: 7,
    actionIdx: 0,
    parkIdx: 0,
    baseBpm: 92,
    currentBpm: 92,
    autoAccel: true,
    showRadar: true,
    running: false,
    timerId: null,
    beatIndex: 0, // 0,1,2,3
    currentNum: 0,
    playerCount: 6,
    eliminated: new Set()
  };

  function isMineNumber(num, n) {
    return num > 0 && (num % n === 0 || String(num).includes(String(n)));
  }

  function stopRhythmMetronome() {
    rhythmState.running = false;
    if (rhythmState.timerId) {
      clearTimeout(rhythmState.timerId);
      rhythmState.timerId = null;
    }
    $('btn-rhythm-toggle').textContent = '▶️ 啟動節拍器';
    $('rhythm-beat-lights')?.querySelectorAll('.beat-dot').forEach((d) => d.classList.remove('lit', 'lit-danger'));
  }

  function renderRhythmConfig() {
    const isMult = rhythmState.mode === 'multiple';
    $('rhythm-multiple-display').classList.toggle('hidden', !isMult);
    $('rhythm-park-display').classList.toggle('hidden', isMult);
    $('row-rhythm-n').classList.toggle('hidden', !isMult);
    $('row-rhythm-action').classList.toggle('hidden', !isMult);
    $('row-rhythm-radar').classList.toggle('hidden', !isMult);

    const actionText = RHYTHM_ACTIONS[rhythmState.actionIdx % RHYTHM_ACTIONS.length];
    $('rhythm-rule-banner').innerHTML = `遇到 <strong>${rhythmState.forbiddenN} 的倍數</strong> 或 <strong>包含 ${rhythmState.forbiddenN}</strong> → <strong>${actionText}</strong>`;
    $('rhythm-bpm-label').textContent = String(rhythmState.currentBpm);

    const parks = activeRooms.rhythm ? seededShuffle(RHYTHM_PARKS, activeRooms.rhythm.seed, 7) : RHYTHM_PARKS;
    const park = parks[rhythmState.parkIdx % parks.length];
    $('rhythm-park-emoji').textContent = park.emoji;
    $('rhythm-park-name').textContent = park.name;
    $('rhythm-park-sample').textContent = `範例：${park.sample}`;

    $('rhythm-p-val').textContent = String(rhythmState.playerCount);
    const grid = $('rhythm-players-grid');
    grid.innerHTML = Array.from({ length: rhythmState.playerCount }, (_, i) => {
      const seat = i + 1;
      const out = rhythmState.eliminated.has(seat);
      return `<button type="button" class="note-seat-btn ${out ? 'out' : ''}" data-rseat="${seat}">${out ? '❌ ' : ''}${seat}號</button>`;
    }).join('');
    grid.querySelectorAll('[data-rseat]').forEach((b) => {
      b.addEventListener('click', () => {
        const s = Number(b.dataset.rseat);
        if (rhythmState.eliminated.has(s)) {
          rhythmState.eliminated.delete(s);
          soundFX.click();
        } else {
          rhythmState.eliminated.add(s);
          soundFX.eliminate();
        }
        renderRhythmConfig();
      });
    });
  }

  function tickRhythmBeat() {
    if (!rhythmState.running) return;
    const step = rhythmState.beatIndex % 4;
    const dots = $('rhythm-beat-lights').querySelectorAll('.beat-dot');
    dots.forEach((d) => d.classList.remove('lit', 'lit-danger'));

    let isDangerStep = false;
    if (step === 0) {
      soundFX.beatKick();
    } else if (step === 1) {
      soundFX.beatKick();
    } else if (step === 2) {
      soundFX.beatClap();
    } else {
      // 第 4 拍：「說！」輪到下一位報數／接龍！
      rhythmState.currentNum += 1;
      if (rhythmState.autoAccel && rhythmState.currentNum % 8 === 0 && rhythmState.currentBpm < 160) {
        rhythmState.currentBpm += 8;
        $('rhythm-bpm-label').textContent = String(rhythmState.currentBpm);
        showToast(`🔥 速度飆升到 ${rhythmState.currentBpm} BPM！`);
      }

      if (rhythmState.mode === 'multiple') {
        const mine = isMineNumber(rhythmState.currentNum, rhythmState.forbiddenN);
        const numEl = $('rhythm-current-num');
        const radarEl = $('rhythm-radar-badge');
        numEl.classList.remove('is-mine');
        void numEl.offsetWidth;

        if (mine) {
          isDangerStep = true;
          soundFX.beatDanger();
          if (rhythmState.showRadar) {
            numEl.textContent = `💥 ${rhythmState.currentNum}`;
            numEl.classList.add('is-mine');
            radarEl.textContent = `禁止唸出！立刻 ${RHYTHM_ACTIONS[rhythmState.actionIdx % RHYTHM_ACTIONS.length]}`;
          } else {
            numEl.textContent = `第 ${rhythmState.currentNum} 拍`;
            radarEl.textContent = '（雷達已隱藏，考驗大家反應！）';
          }
        } else {
          soundFX.beatClap();
          numEl.textContent = String(rhythmState.currentNum);
          radarEl.textContent = '安全報數！';
        }
      } else {
        soundFX.beatClap();
      }
    }

    dots[step]?.classList.add(isDangerStep ? 'lit-danger' : 'lit');
    rhythmState.beatIndex += 1;

    const intervalMs = Math.round(60000 / rhythmState.currentBpm);
    rhythmState.timerId = setTimeout(tickRhythmBeat, intervalMs);
  }

  function setupRhythmGame() {
    const refreshRhythmRoomBar = () =>
      renderRoomBar('rhythm', 'rhythm-room-bar', {
        getCreateOpts: () => ({
          playerCount: rhythmState.playerCount,
          modeOpt: rhythmState.mode === 'multiple' ? rhythmState.forbiddenN : 0
        }),
        onRoundChange: (room) => {
          rhythmState.parkIdx = room.round - 1;
          renderRhythmConfig();
        }
      });
    refreshRhythmRoomBar();
    renderRhythmConfig();

    $('rhythm-host-tabs')?.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundFX.click();
        const isHumanHost = btn.dataset.rhost === 'host';
        $('rhythm-host-tabs').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
        rhythmState.showRadar = isHumanHost;
        $('chk-rhythm-radar').checked = isHumanHost;
        showToast(isHumanHost ? '👑 真人裁判模式：已開啟紅燈地雷雷達抓犯規！' : '🤖 電腦鼓點主持：已隱藏紅燈提示，主揪也能一起專心拍手！');
      });
    });

    $('rhythm-mode-tabs').querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundFX.click();
        stopRhythmMetronome();
        rhythmState.mode = btn.dataset.rmode;
        $('rhythm-mode-tabs').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
        renderRhythmConfig();
      });
    });

    $('rhythm-n-pick').querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundFX.click();
        rhythmState.forbiddenN = Number(btn.dataset.rn);
        $('rhythm-n-pick').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
        renderRhythmConfig();
      });
    });

    $('btn-rhythm-cycle-action').addEventListener('click', () => {
      soundFX.click();
      rhythmState.actionIdx = (rhythmState.actionIdx + 1) % RHYTHM_ACTIONS.length;
      renderRhythmConfig();
    });

    $('rhythm-speed-pick').querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundFX.click();
        rhythmState.baseBpm = Number(btn.dataset.bpm);
        rhythmState.currentBpm = rhythmState.baseBpm;
        $('rhythm-speed-pick').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
        renderRhythmConfig();
      });
    });

    $('chk-rhythm-accel').addEventListener('change', (e) => { rhythmState.autoAccel = e.target.checked; });
    $('chk-rhythm-radar').addEventListener('change', (e) => { rhythmState.showRadar = e.target.checked; });

    $('btn-rhythm-next-park').addEventListener('click', () => {
      soundFX.click();
      rhythmState.parkIdx += 1;
      renderRhythmConfig();
    });

    $('btn-rhythm-toggle').addEventListener('click', () => {
      soundFX.unlock();
      if (rhythmState.running) {
        stopRhythmMetronome();
      } else {
        rhythmState.running = true;
        $('btn-rhythm-toggle').textContent = '⏸️ 暫停節拍器';
        tickRhythmBeat();
      }
    });

    $('btn-rhythm-reset').addEventListener('click', () => {
      soundFX.click();
      stopRhythmMetronome();
      rhythmState.beatIndex = 0;
      rhythmState.currentNum = 0;
      rhythmState.currentBpm = rhythmState.baseBpm;
      rhythmState.eliminated.clear();
      $('rhythm-current-num').textContent = '準備';
      $('rhythm-current-num').classList.remove('is-mine');
      $('rhythm-radar-badge').textContent = '按下方啟動鼓點節拍器！';
      renderRhythmConfig();
    });

    $('btn-rhythm-p-minus').addEventListener('click', () => {
      if (rhythmState.playerCount <= 2) return;
      soundFX.click();
      rhythmState.playerCount -= 1;
      renderRhythmConfig();
    });
    $('btn-rhythm-p-plus').addEventListener('click', () => {
      if (rhythmState.playerCount >= 16) return;
      soundFX.click();
      rhythmState.playerCount += 1;
      renderRhythmConfig();
    });
  }

  /* ==========================================================================
   * GAME 7: 🖐️ 我從來沒有（互動 5 根手指 + 75+ 爆笑題庫）
   * ========================================================================== */
  const neverState = {
    catId: 'family',
    idx: 0,
    customPrompt: '',
    playerCount: 5,
    players: Array.from({ length: 5 }, (_, i) => ({ name: `${i + 1} 號玩家`, fingers: [true, true, true, true, true] }))
  };

  function getNeverPool() {
    const cat = NEVER_CATEGORIES.find((c) => c.id === neverState.catId) || NEVER_CATEGORIES[0];
    return activeRooms.never ? seededShuffle(cat.prompts, activeRooms.never.seed, 9) : cat.prompts;
  }

  function renderNeverUI() {
    const cat = NEVER_CATEGORIES.find((c) => c.id === neverState.catId) || NEVER_CATEGORIES[0];
    const pool = getNeverPool();
    const prompt = neverState.customPrompt || pool[neverState.idx % pool.length];
    $('never-cat-pill').textContent = neverState.customPrompt ? '💬 自訂爆料題' : cat.name;
    $('never-prompt-text').textContent = prompt;

    while (neverState.players.length < neverState.playerCount) {
      neverState.players.push({ name: `${neverState.players.length + 1} 號玩家`, fingers: [true, true, true, true, true] });
    }
    $('never-p-val').textContent = String(neverState.playerCount);

    const list = $('never-players-list');
    list.innerHTML = neverState.players
      .slice(0, neverState.playerCount)
      .map((p, pIdx) => {
        const upCount = p.fingers.filter(Boolean).length;
        return `
        <div class="never-player-row ${upCount === 0 ? 'is-eliminated' : ''}">
          <div class="never-row-top">
            <input type="text" value="${escapeHtml(p.name)}" data-npname="${pIdx}" maxlength="12" />
            <span class="badge-pill">${upCount === 0 ? '💥 折光受罰！' : `剩 ${upCount} 指`}</span>
          </div>
          <div class="fingers-bar">
            ${p.fingers
              .map(
                (up, fIdx) =>
                  `<button type="button" class="finger-btn ${up ? '' : 'folded'}" data-np="${pIdx}" data-nf="${fIdx}" aria-label="折手指">${up ? '☝️' : '✊'}</button>`
              )
              .join('')}
          </div>
        </div>`;
      })
      .join('');

    list.querySelectorAll('[data-npname]').forEach((inp) => {
      inp.addEventListener('input', () => {
        neverState.players[Number(inp.dataset.npname)].name = inp.value;
      });
    });

    list.querySelectorAll('.finger-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pIdx = Number(btn.dataset.np);
        const fIdx = Number(btn.dataset.nf);
        const player = neverState.players[pIdx];
        player.fingers[fIdx] = !player.fingers[fIdx];
        const left = player.fingers.filter(Boolean).length;
        if (left === 0) {
          soundFX.boom();
          showToast(`💥 ${player.name} 5 根手指全部折完！快抽小懲罰！`);
          openNeverPenaltyModal(player.name);
        } else {
          soundFX.pop();
        }
        renderNeverUI();
      });
    });
  }

  function openNeverPenaltyModal(who = '首位折完 5 根手指的人') {
    const pick = BOMB_PENALTIES[Math.floor(Math.random() * BOMB_PENALTIES.length)];
    openActionModal(
      `🎰 ${who} 的小懲罰！`,
      `
      <div class="action-center">
        <div class="action-big-emoji">😂</div>
        <span class="badge-pill">${escapeHtml(pick.type)}</span>
        <div class="penalty-card" style="margin-top:10px;">${escapeHtml(pick.text)}</div>
        <div class="action-btn-stack">
          <button type="button" class="btn btn-accent" id="btn-never-reroll-pen">🎲 再重抽一個懲罰</button>
          <button type="button" class="btn btn-primary" id="btn-never-pen-ok">哈哈接受挑戰！</button>
        </div>
      </div>`
    );
    $('btn-never-reroll-pen').addEventListener('click', () => { soundFX.click(); openNeverPenaltyModal(who); });
    $('btn-never-pen-ok').addEventListener('click', () => { soundFX.click(); closeActionModal(); });
  }

  function setupNeverGame() {
    const refreshNeverRoomBar = () =>
      renderRoomBar('never', 'never-room-bar', {
        getCreateOpts: () => ({
          playerCount: neverState.playerCount,
          modeOpt: NEVER_CATEGORIES.findIndex((c) => c.id === neverState.catId)
        }),
        onRoundChange: (room) => {
          neverState.idx = room.round - 1;
          neverState.customPrompt = '';
          renderNeverUI();
        }
      });
    refreshNeverRoomBar();
    renderNeverUI();

    $('never-cat-tabs').querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundFX.click();
        neverState.catId = btn.dataset.ncat;
        neverState.idx = 0;
        neverState.customPrompt = '';
        $('never-cat-tabs').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
        renderNeverUI();
      });
    });

    $('btn-never-next').addEventListener('click', () => {
      soundFX.flip();
      neverState.customPrompt = '';
      neverState.idx += 1;
      if (activeRooms.never) {
        activeRooms.never.round = neverState.idx + 1;
        refreshNeverRoomBar();
      }
      renderNeverUI();
    });

    $('btn-never-penalty').addEventListener('click', () => { soundFX.win(); openNeverPenaltyModal(); });
    $('btn-never-reset-hands').addEventListener('click', () => {
      soundFX.click();
      neverState.players.forEach((p) => { p.fingers = [true, true, true, true, true]; });
      renderNeverUI();
      showToast('全員 5 根手指滿血復活！');
    });

    $('btn-never-p-minus').addEventListener('click', () => {
      if (neverState.playerCount <= 1) return;
      soundFX.click();
      neverState.playerCount -= 1;
      renderNeverUI();
    });
    $('btn-never-p-plus').addEventListener('click', () => {
      if (neverState.playerCount >= 16) return;
      soundFX.click();
      neverState.playerCount += 1;
      renderNeverUI();
    });

    $('form-never-custom').addEventListener('submit', (e) => {
      e.preventDefault();
      const raw = $('input-never-custom').value.trim();
      if (!raw) return;
      soundFX.hint();
      neverState.customPrompt = raw.startsWith('我從來沒有') ? raw : `我從來沒有「${raw}」`;
      $('input-never-custom').value = '';
      renderNeverUI();
    });
  }

  /* ==========================================================================
   * GAME 8: 🤪 表情包模仿大賽（AI 表情包 + 20 卡通插畫 + 相簿上傳 + 3秒定格）
   * ========================================================================== */
  const memeState = {
    idx: 0,
    round: 1,
    customImgUrl: null,
    playerCount: 5,
    hostIdx: 0,
    players: Array.from({ length: 5 }, (_, i) => ({ name: `${i + 1} 號玩家`, wins: 0 })),
    countdownTimer: null
  };

  function stopMemeTimer() {
    if (memeState.countdownTimer) {
      clearInterval(memeState.countdownTimer);
      memeState.countdownTimer = null;
    }
    $('meme-countdown-overlay')?.classList.add('hidden');
  }

  function getMemePool() {
    return activeRooms.meme ? seededShuffle(ALL_MEMES, activeRooms.meme.seed, 13) : ALL_MEMES;
  }

  function renderMemeUI() {
    while (memeState.players.length < memeState.playerCount) {
      memeState.players.push({ name: `${memeState.players.length + 1} 號玩家`, wins: 0 });
    }
    if (memeState.hostIdx >= memeState.playerCount) memeState.hostIdx = 0;

    $('meme-p-val').textContent = String(memeState.playerCount);
    $('meme-round-badge').textContent = `第 ${memeState.round} 輪`;
    $('meme-current-host').textContent = memeState.players[memeState.hostIdx].name;

    const artWrap = $('meme-art-wrap');
    if (memeState.customImgUrl) {
      artWrap.innerHTML = `<img src="${memeState.customImgUrl}" alt="玩家自訂搞笑表情包"/>`;
      $('meme-title').textContent = '📷 關主私藏搞笑圖片！';
      $('meme-caption').textContent = '「給我一模一樣的還原這個神表情！」';
      $('meme-tip').textContent = '💡 自由發揮，越像越好笑越容易奪冠！';
    } else {
      const pool = getMemePool();
      const item = pool[memeState.idx % pool.length];
      artWrap.innerHTML = item.img
        ? `<img src="${item.img}" alt="${escapeHtml(item.title)}"/>`
        : renderMemeSvg(item);
      $('meme-title').textContent = item.title;
      $('meme-caption').textContent = item.caption;
      $('meme-tip').textContent = `💡 動作提示：${item.tip}`;
    }

    const voteGrid = $('meme-vote-grid');
    voteGrid.innerHTML = memeState.players
      .slice(0, memeState.playerCount)
      .map((p, idx) => {
        const isHost = idx === memeState.hostIdx;
        return `
        <button type="button" class="meme-player-btn ${isHost ? 'is-host' : ''}" data-mvote="${idx}">
          <strong>${isHost ? '👑 ' : '🤪 '}${escapeHtml(p.name)}</strong>
          <small>獲勝 ${p.wins} 次 ${isHost ? '（目前關主）' : '・點此投他贏'}</small>
        </button>`;
      })
      .join('');

    voteGrid.querySelectorAll('[data-mvote]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.mvote);
        memeState.players[idx].wins += 1;
        memeState.hostIdx = idx;
        memeState.round += 1;
        memeState.customImgUrl = null;
        memeState.idx += 1;
        soundFX.win();
        triggerConfetti(70);
        showToast(`🏆 ${memeState.players[idx].name} 贏得本輪！晉升為第 ${memeState.round} 輪關主！`);
        if (activeRooms.meme) {
          activeRooms.meme.round = memeState.round;
          refreshMemeRoomBar();
        }
        renderMemeUI();
      });
    });
  }

  let refreshMemeRoomBar = () => {};
  function setupMemeGame() {
    refreshMemeRoomBar = () =>
      renderRoomBar('meme', 'meme-room-bar', {
        getCreateOpts: () => ({ playerCount: memeState.playerCount, modeOpt: 0 }),
        onRoundChange: (room) => {
          memeState.idx = room.round - 1;
          memeState.round = room.round;
          memeState.customImgUrl = null;
          renderMemeUI();
        }
      });
    refreshMemeRoomBar();
    renderMemeUI();

    $('btn-meme-3sec').addEventListener('click', () => {
      stopMemeTimer();
      soundFX.unlock();
      let left = 3;
      const overlay = $('meme-countdown-overlay');
      overlay.textContent = '3';
      overlay.classList.remove('hidden');
      soundFX.countdownPulse(3);

      memeState.countdownTimer = setInterval(() => {
        left -= 1;
        if (left <= 0) {
          stopMemeTimer();
          soundFX.shutter();
          const flash = $('camera-flash');
          flash.classList.add('active');
          setTimeout(() => flash.classList.remove('active'), 240);
          showToast('📸 喀嚓！！全員定格不准笑，快投票選出最像／最好笑冠軍！');
        } else {
          overlay.textContent = String(left);
          soundFX.countdownPulse(left);
        }
      }, 1000);
    });

    $('btn-meme-next').addEventListener('click', () => {
      soundFX.flip();
      memeState.customImgUrl = null;
      memeState.idx += 1;
      renderMemeUI();
    });

    $('input-meme-upload').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        memeState.customImgUrl = reader.result;
        soundFX.hint();
        renderMemeUI();
        showToast('📷 自訂相簿表情包已載入！');
      };
      reader.readAsDataURL(file);
    });

    $('btn-meme-p-minus').addEventListener('click', () => {
      if (memeState.playerCount <= 2) return;
      soundFX.click();
      memeState.playerCount -= 1;
      renderMemeUI();
    });
    $('btn-meme-p-plus').addEventListener('click', () => {
      if (memeState.playerCount >= 16) return;
      soundFX.click();
      memeState.playerCount += 1;
      renderMemeUI();
    });
    $('btn-meme-reset-scores').addEventListener('click', () => {
      soundFX.click();
      memeState.players.forEach((p) => { p.wins = 0; });
      memeState.round = 1;
      memeState.hostIdx = 0;
      renderMemeUI();
      showToast('已重置排行榜！');
    });
  }

  /* ==========================================================================
   * GAME 9: 🐺 狼人殺（角色能力說明卡 ＋ 語音法官引導進程 ＋ QR開房發牌）
   * ========================================================================== */
  const wwState = {
    hostMode: 'hostless', // hostless (電腦語音法官・鎖上帝防雷) | host (真人法官・解鎖上帝視角)
    playerCount: 8,
    useHunter: true,
    useGuard: false,
    seed: Math.floor(Math.random() * 65536),
    round: 1,
    assignments: [], // [{ seat, roleId, alive }]
    godVisible: false,
    healUsed: false,
    poisonUsed: false,
    autoSeqCancelled: false
  };

  function dealWerewolf(seedOverride = null, roundNum = 1) {
    const deck = buildWerewolfDeck(wwState.playerCount, {
      useHunter: wwState.useHunter,
      useGuard: wwState.useGuard
    });
    const seed = seedOverride !== null ? seedOverride : wwState.seed;
    const shuffled = seededShuffle(deck, seed, roundNum * 31);
    wwState.assignments = shuffled.map((roleId, i) => ({
      seat: i + 1,
      roleId,
      alive: true
    }));
    wwState.healUsed = false;
    wwState.poisonUsed = false;
    wwState.godVisible = false;
    $('ww-card-stage').classList.add('hidden');
    renderWerewolfUI();
  }

  function getWwVoiceSteps() {
    const steps = [
      { id: 'dark', label: '🌙 天黑請閉眼', speech: '天黑請閉眼，請所有玩家低下頭閉上眼睛，保持安靜。' }
    ];
    if (wwState.useGuard) {
      steps.push({ id: 'guard', label: '🛡️ 守衛行動', speech: '守衛請睜眼。請用手勢指出今晚你要守護的玩家。守衛請閉眼。' });
    }
    steps.push(
      { id: 'wolf', label: '🐺 狼人行動', speech: '狼人請睜眼。請確認彼此的狼隊友，並無聲商量今晚要襲擊哪一位玩家。確認目標後，狼人請閉眼。' },
      { id: 'seer', label: '🔮 預言家查驗', speech: '預言家請睜眼。請指向一位你想查驗身分的玩家。好人請比讚，狼人請比叉。預言家請閉眼。' },
      { id: 'witch', label: '🧪 女巫用藥', speech: '女巫請睜眼。今晚這名玩家遭到襲擊，你要使用解藥救他嗎？或者你要使用毒藥毒殺哪一位玩家？女巫請閉眼。' },
      { id: 'dawn', label: '☀️ 天亮請睜眼', speech: '天亮了！請所有玩家睜開眼睛！現在由法官公布昨晚的結果，準備開始白天發言討論！' },
      { id: 'vote', label: '🗳️ 放逐投票', speech: '白天發言時間結束！請所有存活玩家準備，三、二、一，同時指向你認為是狼人的玩家！' }
    );
    return steps;
  }

  function renderWerewolfUI() {
    $('ww-p-val').textContent = String(wwState.playerCount);
    $('ww-round-label').textContent = `第 ${wwState.round} 局`;

    // 顯示板子組成膠囊
    const counts = {};
    wwState.assignments.forEach((a) => { counts[a.roleId] = (counts[a.roleId] || 0) + 1; });
    $('ww-deck-pills').innerHTML = Object.entries(counts)
      .map(([rid, c]) => {
        const r = WEREWOLF_ROLES[rid];
        return `<span class="role-pill ${r.team === 'wolf' ? 'und' : 'civ'}">${r.emoji} ${r.name} <strong>${c}</strong></span>`;
      })
      .join('');

    // 座號翻牌網格
    const seatGrid = $('ww-seat-grid');
    seatGrid.innerHTML = wwState.assignments
      .map((a) => `<button type="button" class="seat-pick-btn" data-wwseat="${a.seat}">${a.seat} 號</button>`)
      .join('');
    seatGrid.querySelectorAll('[data-wwseat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundFX.flip();
        const seatNum = Number(btn.dataset.wwseat);
        const item = wwState.assignments.find((x) => x.seat === seatNum);
        const role = WEREWOLF_ROLES[item.roleId];
        const stage = $('ww-card-stage');
        stage.innerHTML = `
          <div class="role-ability-card ${role.team === 'wolf' ? 'team-evil' : 'team-good'}">
            <div class="rac-head">
              <span class="rac-title">${role.emoji} ${seatNum} 號玩家：${role.name}</span>
              <span class="badge-pill">${role.teamLabel}</span>
            </div>
            <p class="rac-desc"><strong>🃏 角色能力：</strong>${role.ability}</p>
            <p class="rac-tip">${role.tip}</p>
          </div>
          <button type="button" class="btn btn-primary btn-block" id="btn-ww-hide-card" style="margin-top:10px;">🙈 記住了！立刻蓋上身分卡</button>
        `;
        stage.classList.remove('hidden');
        $('btn-ww-hide-card').addEventListener('click', () => {
          soundFX.hideCard();
          stage.classList.add('hidden');
        });
      });
    });

    // 語音步驟按鈕
    const steps = getWwVoiceSteps();
    const stepGrid = $('ww-voice-steps');
    stepGrid.innerHTML = steps
      .map((s) => `<button type="button" class="voice-step-btn" data-wwstep="${s.id}">${s.label}</button>`)
      .join('');
    stepGrid.querySelectorAll('[data-wwstep]').forEach((btn) => {
      btn.addEventListener('click', () => {
        wwState.autoSeqCancelled = true;
        const step = steps.find((s) => s.id === btn.dataset.wwstep);
        stepGrid.querySelectorAll('.voice-step-btn').forEach((b) => b.classList.remove('speaking'));
        btn.classList.add('speaking');
        $('ww-voice-status').textContent = `🎙️ 正在語音引導：${step.speech}`;
        voiceNarrator.speak(step.speech, {
          onEnd: () => btn.classList.remove('speaking')
        });
      });
    });

    // 藥水與法官存活名單（電腦主持模式鎖定上帝視角防主揪劇透！）
    const isHumanHost = wwState.hostMode === 'host';
    $('btn-ww-toggle-god').classList.toggle('hidden', !isHumanHost);
    if (!isHumanHost) wwState.godVisible = false;
    $('btn-ww-heal').textContent = wwState.healUsed ? '🧪 女巫解藥：已使用' : '🧪 女巫解藥：尚未使用';
    $('btn-ww-poison').textContent = wwState.poisonUsed ? '☠️ 女巫毒藥：已使用' : '☠️ 女巫毒藥：尚未使用';

    const roster = $('ww-alive-roster');
    roster.innerHTML = wwState.assignments
      .map((a) => {
        const role = WEREWOLF_ROLES[a.roleId];
        return `
        <div class="roster-row host-clickable ${a.alive ? '' : 'is-out'}" data-wwalive="${a.seat}">
          <div class="roster-left">
            <span class="roster-num">${a.seat}</span>
            <strong>${a.seat} 號玩家</strong>
            <small>${a.alive ? '存活中' : '已出局'}</small>
          </div>
          <span class="roster-role-tag ${wwState.godVisible ? (role.team === 'wolf' ? 'tag-und' : 'tag-civ') : ''}">
            ${wwState.godVisible ? `${role.emoji} ${role.name}` : isHumanHost ? '🔒 點上方開上帝視角' : '🤖 電腦主持防雷鎖定'}
          </span>
        </div>`;
      })
      .join('');
    roster.querySelectorAll('[data-wwalive]').forEach((row) => {
      row.addEventListener('click', () => {
        const s = Number(row.dataset.wwalive);
        const target = wwState.assignments.find((x) => x.seat === s);
        target.alive = !target.alive;
        if (target.alive) soundFX.click();
        else soundFX.eliminate();
        renderWerewolfUI();
      });
    });
  }

  function runAutoVoiceSequence(steps, statusEl, gridEl, cancelGetter) {
    let idx = 0;
    const next = () => {
      if (cancelGetter() || idx >= steps.length) {
        gridEl.querySelectorAll('.voice-step-btn').forEach((b) => b.classList.remove('speaking'));
        if (!cancelGetter()) statusEl.textContent = '✅ 本階段語音引導完成！';
        return;
      }
      const step = steps[idx];
      gridEl.querySelectorAll('.voice-step-btn').forEach((b) => {
        b.classList.toggle('speaking', b.dataset.wwstep === step.id || b.dataset.avstep === step.id);
      });
      statusEl.textContent = `🎙️ (${idx + 1}/${steps.length}) ${step.speech}`;
      voiceNarrator.speak(step.speech, {
        onEnd: () => {
          if (cancelGetter()) return;
          idx += 1;
          setTimeout(next, 1400); // 每段之間預留 1.4 秒給玩家睜眼比手勢！
        }
      });
    };
    next();
  }

  function setupWerewolfGame() {
    dealWerewolf();

    const refreshWwRoomBar = () =>
      renderRoomBar('werewolf', 'ww-room-bar', {
        getCreateOpts: () => ({
          playerCount: wwState.playerCount,
          modeOpt: (wwState.useHunter ? 1 : 0) | (wwState.useGuard ? 2 : 0)
        }),
        onRoundChange: (room) => {
          wwState.round = room.round;
          dealWerewolf(room.seed, room.round);
        }
      });
    refreshWwRoomBar();

    $('btn-ww-p-minus').addEventListener('click', () => {
      if (wwState.playerCount <= 6) return;
      soundFX.click();
      wwState.playerCount -= 1;
      dealWerewolf(activeRooms.werewolf ? activeRooms.werewolf.seed : null, wwState.round);
    });
    $('btn-ww-p-plus').addEventListener('click', () => {
      if (wwState.playerCount >= 12) return;
      soundFX.click();
      wwState.playerCount += 1;
      dealWerewolf(activeRooms.werewolf ? activeRooms.werewolf.seed : null, wwState.round);
    });
    $('chk-ww-hunter').addEventListener('change', (e) => {
      wwState.useHunter = e.target.checked;
      dealWerewolf(activeRooms.werewolf ? activeRooms.werewolf.seed : null, wwState.round);
    });
    $('chk-ww-guard').addEventListener('change', (e) => {
      wwState.useGuard = e.target.checked;
      dealWerewolf(activeRooms.werewolf ? activeRooms.werewolf.seed : null, wwState.round);
    });
    $('btn-ww-deal').addEventListener('click', () => {
      soundFX.flip();
      wwState.seed = Math.floor(Math.random() * 65536);
      wwState.round += 1;
      dealWerewolf(activeRooms.werewolf ? activeRooms.werewolf.seed : null, wwState.round);
      showToast('🎴 狼人殺已重新洗牌！請依序點擊座號偷看身分卡');
    });
    $('btn-ww-create-room').addEventListener('click', () => {
      const btn = $('ww-room-bar').querySelector('[data-create-room], [data-room-qr]');
      if (btn) btn.click();
    });
    $('btn-ww-all-cards').addEventListener('click', () => {
      soundFX.click();
      const cardsHtml = Object.values(WEREWOLF_ROLES)
        .map(
          (r) => `
        <div class="role-ability-card ${r.team === 'wolf' ? 'team-evil' : 'team-good'}" style="margin-bottom:10px;">
          <div class="rac-head"><span class="rac-title">${r.emoji} ${r.name}</span><span class="badge-pill">${r.teamLabel}</span></div>
          <p class="rac-desc">${r.ability}</p>
          <p class="rac-tip">${r.tip}</p>
        </div>`
        )
        .join('');
      openActionModal('🃏 狼人殺｜全部角色能力說明卡', cardsHtml);
    });
    $('btn-ww-auto-night').addEventListener('click', () => {
      soundFX.unlock();
      wwState.autoSeqCancelled = false;
      const nightSteps = getWwVoiceSteps().filter((s) => s.id !== 'vote');
      runAutoVoiceSequence(nightSteps, $('ww-voice-status'), $('ww-voice-steps'), () => wwState.autoSeqCancelled);
    });
    $('btn-ww-voice-stop').addEventListener('click', () => {
      wwState.autoSeqCancelled = true;
      voiceNarrator.stop();
      $('ww-voice-status').textContent = '⏹️ 已停止語音引導。';
      $('ww-voice-steps').querySelectorAll('.voice-step-btn').forEach((b) => b.classList.remove('speaking'));
    });
    $('ww-host-tabs')?.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundFX.click();
        wwState.hostMode = btn.dataset.wwhost;
        wwState.godVisible = false;
        $('ww-host-tabs').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
        renderWerewolfUI();
        showToast(wwState.hostMode === 'host' ? '👑 真人法官模式：已解鎖上帝看全體身分！' : '🤖 電腦語音法官模式：已上鎖上帝視角，主揪可放心一起玩！');
      });
    });

    $('btn-ww-toggle-god').addEventListener('click', () => {
      soundFX.click();
      wwState.godVisible = !wwState.godVisible;
      renderWerewolfUI();
    });
    $('btn-ww-heal').addEventListener('click', () => { soundFX.click(); wwState.healUsed = !wwState.healUsed; renderWerewolfUI(); });
    $('btn-ww-poison').addEventListener('click', () => { soundFX.click(); wwState.poisonUsed = !wwState.poisonUsed; renderWerewolfUI(); });
  }

  /* ==========================================================================
   * GAME 10: ⚔️ 阿瓦隆（角色能力卡 ＋ 自動夜晚情報 ＋ 閉眼相認語音 ＋ 秘密任務）
   * ========================================================================== */
  const avState = {
    hostMode: 'hostless', // hostless (電腦語音引導・主揪一起玩) | host (真人裁判上帝輔助)
    hostRevealed: false,
    playerCount: 6,
    usePM: true,
    useMordred: false,
    useOberon: false,
    seed: Math.floor(Math.random() * 65536),
    round: 1,
    assignments: [], // [{ seat, roleId }]
    questResults: [null, null, null, null, null], // null | 'good' | 'evil'
    currentQuest: 0,
    votingProgress: null, // { required, collected: [] }
    autoSeqCancelled: false
  };

  function dealAvalon(seedOverride = null, roundNum = 1) {
    const deck = buildAvalonDeck(avState.playerCount, {
      usePercivalMorgana: avState.usePM,
      useMordred: avState.useMordred,
      useOberon: avState.useOberon
    });
    const seed = seedOverride !== null ? seedOverride : avState.seed;
    const shuffled = seededShuffle(deck, seed, roundNum * 43);
    avState.assignments = shuffled.map((roleId, i) => ({ seat: i + 1, roleId }));
    avState.questResults = [null, null, null, null, null];
    avState.currentQuest = 0;
    avState.votingProgress = null;
    $('av-card-stage').classList.add('hidden');
    $('av-assassinate-box').classList.add('hidden');
    renderAvalonUI();
  }

  function getAvalonNightIntel(seatNum, roleId) {
    const evilsVisibleToMerlin = avState.assignments
      .filter((a) => AVALON_ROLES[a.roleId].team === 'evil' && a.roleId !== 'mordred')
      .map((a) => `${a.seat}號`);
    const evilsVisibleToEvil = avState.assignments
      .filter((a) => AVALON_ROLES[a.roleId].team === 'evil' && a.roleId !== 'oberon' && a.seat !== seatNum)
      .map((a) => `${a.seat}號`);
    const merlinAndMorgana = avState.assignments
      .filter((a) => a.roleId === 'merlin' || a.roleId === 'morgana')
      .map((a) => `${a.seat}號`);

    if (roleId === 'merlin') {
      return `👁️ 梅林專屬夜晚視野：你感應到的邪惡壞人是【${evilsVisibleToMerlin.join('、') || '無'}】！（若有莫德雷德則無法感應）`;
    }
    if (roleId === 'percival') {
      return `👁️ 派西維爾專屬視野：你看見的梅林／莫甘娜候選人是【${merlinAndMorgana.join('、')}】（其中一真一假，請分辨並保護真梅林！）`;
    }
    if (roleId === 'oberon') {
      return '👁️ 孤狼壞人視野：你看不到紅方隊友，隊友也看不到你（但梅林看得見你喔！）';
    }
    if (AVALON_ROLES[roleId].team === 'evil') {
      return `👁️ 紅方壞人相認情報：你的邪惡隊友是【${evilsVisibleToEvil.join('、') || '無（其他為奧伯倫）'}】！`;
    }
    return '👁️ 忠誠藍方視野：你沒有夜晚情報，請用火眼金睛抓出任務中的破壞者！';
  }

  function getAvalonVoiceSteps() {
    const steps = [
      { id: 'close', label: '🌙 全體閉眼握拳', speech: '所有玩家請閉上眼睛，雙手握拳放在桌面上，準備進入阿瓦隆相認階段。' },
      {
        id: 'evil',
        label: '😈 壞人互認',
        speech: avState.useOberon
          ? '除了奧伯倫以外的壞人陣營，請睜眼互相確認隊友。確認完畢，壞人請閉眼。'
          : '所有邪惡陣營的壞人請睜眼，互相確認彼此的隊友。確認完畢，壞人請閉眼。'
      },
      {
        id: 'merlin',
        label: '🧙 梅林看壞人',
        speech: avState.useMordred
          ? '現在請除了莫德雷德以外的所有壞人豎起大拇指。梅林請睜眼，確認場上豎起大拇指的壞人。梅林請閉眼，壞人請放下大拇指。'
          : '現在請所有壞人豎起大拇指。梅林請睜眼，確認場上豎起大拇指的邪惡壞人。梅林請閉眼，壞人請放下大拇指。'
      }
    ];
    if (avState.usePM) {
      steps.push({
        id: 'percival',
        label: '🛡️ 派西維爾看梅林',
        speech: '現在請梅林與莫甘娜同時豎起大拇指。派西維爾請睜眼，記住這兩位神秘人物。派西維爾請閉眼，梅林與莫甘娜請放下大拇指。'
      });
    }
    steps.push(
      { id: 'open', label: '☀️ 全員睜眼開戰', speech: '所有玩家請睜開眼睛！阿瓦隆圓桌任務正式開始！請第一任隊長挑選隊員並展開討論！' },
      { id: 'assassin', label: '🗡️ 刺殺梅林播報', speech: '正義藍方已經完成三次任務！邪惡紅方發動最終絕殺！請刺客亮牌，與壞人隊友討論後，指認誰才是真正的梅林！' }
    );
    return steps;
  }

  function renderAvalonUI() {
    $('av-p-val').textContent = String(avState.playerCount);
    $('av-round-label').textContent = `第 ${avState.round} 局`;
    const cfg = AVALON_BOARD_CONFIG[avState.playerCount];

    const avHostCard = $('av-host-quick-card');
    if (avHostCard) {
      avHostCard.classList.toggle('hidden', avState.hostMode !== 'host');
      if (avState.hostMode === 'host') {
        $('av-host-quick-body').innerHTML = avState.hostRevealed
          ? avState.assignments.map((a) => `${a.seat}號:${AVALON_ROLES[a.roleId].emoji}${AVALON_ROLES[a.roleId].name}`).join(' ｜ ')
          : '🔒 已隱藏全體身分（真人主持人點右上角偷看）';
      }
    }

    const counts = {};
    avState.assignments.forEach((a) => { counts[a.roleId] = (counts[a.roleId] || 0) + 1; });
    $('av-deck-pills').innerHTML = Object.entries(counts)
      .map(([rid, c]) => {
        const r = AVALON_ROLES[rid];
        return `<span class="role-pill ${r.team === 'evil' ? 'und' : 'civ'}">${r.emoji} ${r.name} <strong>${c}</strong></span>`;
      })
      .join('');

    const seatGrid = $('av-seat-grid');
    seatGrid.innerHTML = avState.assignments
      .map((a) => `<button type="button" class="seat-pick-btn" data-avseat="${a.seat}">${a.seat} 號</button>`)
      .join('');
    seatGrid.querySelectorAll('[data-avseat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundFX.flip();
        const seatNum = Number(btn.dataset.avseat);
        const item = avState.assignments.find((x) => x.seat === seatNum);
        const role = AVALON_ROLES[item.roleId];
        const intel = getAvalonNightIntel(seatNum, item.roleId);
        const stage = $('av-card-stage');
        stage.innerHTML = `
          <div class="role-ability-card ${role.team === 'evil' ? 'team-evil' : 'team-good'}">
            <div class="rac-head">
              <span class="rac-title">${role.emoji} ${seatNum} 號玩家：${role.name}</span>
              <span class="badge-pill">${role.teamLabel}</span>
            </div>
            <p class="rac-desc"><strong>🃏 角色能力：</strong>${role.ability}</p>
            <div class="hint-bubble" style="margin:8px 0;"><strong>${intel}</strong></div>
            <p class="rac-tip">${role.tip}</p>
          </div>
          <button type="button" class="btn btn-primary btn-block" id="btn-av-hide-card" style="margin-top:10px;">🙈 記住了！立刻蓋上身分卡</button>
        `;
        stage.classList.remove('hidden');
        $('btn-av-hide-card').addEventListener('click', () => {
          soundFX.hideCard();
          stage.classList.add('hidden');
        });
      });
    });

    // 語音步驟鈕
    const steps = getAvalonVoiceSteps();
    const vGrid = $('av-voice-steps');
    vGrid.innerHTML = steps
      .map((s) => `<button type="button" class="voice-step-btn" data-avstep="${s.id}">${s.label}</button>`)
      .join('');
    vGrid.querySelectorAll('[data-avstep]').forEach((btn) => {
      btn.addEventListener('click', () => {
        avState.autoSeqCancelled = true;
        const step = steps.find((s) => s.id === btn.dataset.avstep);
        vGrid.querySelectorAll('.voice-step-btn').forEach((b) => b.classList.remove('speaking'));
        btn.classList.add('speaking');
        $('av-voice-status').textContent = `🎙️ 正在語音引導：${step.speech}`;
        voiceNarrator.speak(step.speech, { onEnd: () => btn.classList.remove('speaking') });
      });
    });

    // 5 輪任務計分板
    const goodWins = avState.questResults.filter((r) => r === 'good').length;
    const evilWins = avState.questResults.filter((r) => r === 'evil').length;
    $('av-score-badge').textContent = `藍 ${goodWins} ： ${evilWins} 紅`;

    $('av-quest-track').innerHTML = cfg.quests
      .map((qNum, i) => {
        const res = avState.questResults[i];
        const cls = res === 'good' ? 'win-good' : res === 'evil' ? 'win-evil' : i === avState.currentQuest ? 'current' : '';
        const star = i === 3 && cfg.twoFailsRound4 ? '2敗!' : `${qNum}人`;
        return `
        <div class="quest-circle ${cls}">
          <span>R${i + 1}</span>
          <small>${res === 'good' ? '✅成功' : res === 'evil' ? '❌失敗' : star}</small>
        </div>`;
      })
      .join('');

    const voteBox = $('av-quest-vote-box');
    const assassBox = $('av-assassinate-box');

    if (evilWins >= 3) {
      $('av-quest-hint').textContent = '😈 邪惡紅方已破壞 3 次任務！紅方陣營直接獲勝！';
      voteBox.innerHTML = `<button type="button" class="btn btn-primary btn-block" id="btn-av-quick-new">🔁 開啟全新一局阿瓦隆</button>`;
      $('btn-av-quick-new').addEventListener('click', () => { avState.seed = Math.floor(Math.random() * 65536); avState.round += 1; dealAvalon(); });
      assassBox.classList.add('hidden');
      return;
    }

    if (goodWins >= 3) {
      $('av-quest-hint').textContent = '🎉 藍方達成 3 次任務成功！最後關頭：刺客刺殺梅林！';
      voteBox.innerHTML = '';
      assassBox.classList.remove('hidden');
      const aGrid = $('av-assassinate-grid');
      aGrid.innerHTML = avState.assignments
        .map((a) => `<button type="button" class="seat-pick-btn" data-kill="${a.seat}">🗡️ ${a.seat} 號</button>`)
        .join('');
      aGrid.querySelectorAll('[data-kill]').forEach((b) => {
        b.addEventListener('click', () => {
          const targetSeat = Number(b.dataset.kill);
          const item = avState.assignments.find((x) => x.seat === targetSeat);
          const hit = item.roleId === 'merlin';
          if (hit) soundFX.boom();
          else { soundFX.win(); triggerConfetti(100); }
          openActionModal(
            hit ? '🗡️ 刺殺成功！邪惡紅方逆轉勝！' : '🛡️ 刺殺失敗！正義藍方大獲全勝！',
            `<div class="action-center">
              <div class="action-big-emoji">${hit ? '😈' : '🏆'}</div>
              <p>${targetSeat} 號玩家真實身分是 <strong>${AVALON_ROLES[item.roleId].emoji} ${AVALON_ROLES[item.roleId].name}</strong>！</p>
              <p>${hit ? '梅林身分不幸曝光，紅方在最後一秒翻盤獲勝！' : '刺客猜錯人啦！梅林成功藏身到底，正義陣營贏得榮耀勝利！'}</p>
              <button type="button" class="btn btn-primary btn-block" id="btn-av-end-close">查看全體覆盤</button>
            </div>`
          );
          $('btn-av-end-close').addEventListener('click', () => {
            closeActionModal();
            openAvalonRevealModal();
          });
        });
      });
      return;
    }

    const reqPlayers = cfg.quests[avState.currentQuest];
    const need2 = avState.currentQuest === 3 && cfg.twoFailsRound4;
    $('av-quest-hint').textContent = `目前第 ${avState.currentQuest + 1} 輪任務：請隊長挑選 ${reqPlayers} 位隊員出任務${need2 ? '（⚠️ 本輪需出現 2 張失敗才算任務失敗！）' : ''}`;

    if (!avState.votingProgress) {
      voteBox.innerHTML = `<button type="button" class="btn btn-accent btn-block" id="btn-av-start-quest">🗳️ 啟動第 ${avState.currentQuest + 1} 輪「秘密投任務卡（${reqPlayers} 人）」</button>`;
      $('btn-av-start-quest').addEventListener('click', () => {
        soundFX.click();
        avState.votingProgress = { required: reqPlayers, collected: [] };
        renderAvalonUI();
      });
    } else {
      const done = avState.votingProgress.collected.length;
      const req = avState.votingProgress.required;
      if (done < req) {
        voteBox.innerHTML = `
          <div class="hint-bubble" style="text-align:center;">
            <strong>🔐 請交給第 ${done + 1} / ${req} 位出任務隊員秘密投票</strong>
            <small>（好人只能投任務成功；壞人可選擇投失敗破壞任務！）</small>
            <div class="mode-btn-row" style="margin-top:10px;">
              <button type="button" class="btn btn-success-solid" id="btn-av-vote-ok">✅ 任務成功</button>
              <button type="button" class="btn btn-danger" id="btn-av-vote-fail">❌ 任務失敗</button>
            </div>
          </div>`;
        $('btn-av-vote-ok').addEventListener('click', () => {
          soundFX.hideCard();
          avState.votingProgress.collected.push('ok');
          renderAvalonUI();
        });
        $('btn-av-vote-fail').addEventListener('click', () => {
          soundFX.hideCard();
          avState.votingProgress.collected.push('fail');
          renderAvalonUI();
        });
      } else {
        voteBox.innerHTML = `<button type="button" class="btn btn-primary btn-lg btn-block" id="btn-av-open-votes">🎉 ${req} 張任務票已收齊！洗牌開票揭曉！</button>`;
        $('btn-av-open-votes').addEventListener('click', () => {
          const failCount = avState.votingProgress.collected.filter((x) => x === 'fail').length;
          const okCount = req - failCount;
          const failed = need2 ? failCount >= 2 : failCount >= 1;
          avState.questResults[avState.currentQuest] = failed ? 'evil' : 'good';
          avState.currentQuest += 1;
          avState.votingProgress = null;
          if (failed) soundFX.boom();
          else { soundFX.win(); triggerConfetti(50); }
          showToast(failed ? `❌ 任務失敗！開出 ${okCount} 成功、${failCount} 失敗！` : `✅ 任務成功！開出 ${okCount} 成功、${failCount} 失敗！`);
          renderAvalonUI();
        });
      }
    }
  }

  function openAvalonRevealModal() {
    const html = `<div class="result-roster">
      ${avState.assignments
        .map((a) => {
          const r = AVALON_ROLES[a.roleId];
          return `<div class="roster-row"><div class="roster-left"><span class="roster-num">${a.seat}</span><strong>${a.seat} 號玩家</strong></div><span class="roster-role-tag ${r.team === 'evil' ? 'tag-und' : 'tag-civ'}">${r.emoji} ${r.name}</span></div>`;
        })
        .join('')}
    </div>`;
    openActionModal('🎭 阿瓦隆｜全體身分大覆盤', html);
  }

  function setupAvalonGame() {
    dealAvalon();
    const refreshAvRoomBar = () =>
      renderRoomBar('avalon', 'av-room-bar', {
        getCreateOpts: () => ({
          playerCount: avState.playerCount,
          modeOpt: (avState.usePM ? 1 : 0) | (avState.useMordred ? 2 : 0) | (avState.useOberon ? 4 : 0)
        }),
        onRoundChange: (room) => {
          avState.round = room.round;
          dealAvalon(room.seed, room.round);
        }
      });
    refreshAvRoomBar();

    $('btn-av-p-minus').addEventListener('click', () => {
      if (avState.playerCount <= 5) return;
      soundFX.click();
      avState.playerCount -= 1;
      dealAvalon(activeRooms.avalon ? activeRooms.avalon.seed : null, avState.round);
    });
    $('btn-av-p-plus').addEventListener('click', () => {
      if (avState.playerCount >= 10) return;
      soundFX.click();
      avState.playerCount += 1;
      dealAvalon(activeRooms.avalon ? activeRooms.avalon.seed : null, avState.round);
    });
    $('chk-av-pm').addEventListener('change', (e) => { avState.usePM = e.target.checked; dealAvalon(); });
    $('chk-av-mordred').addEventListener('change', (e) => { avState.useMordred = e.target.checked; dealAvalon(); });
    $('chk-av-oberon').addEventListener('change', (e) => { avState.useOberon = e.target.checked; dealAvalon(); });

    $('btn-av-deal').addEventListener('click', () => {
      soundFX.flip();
      avState.seed = Math.floor(Math.random() * 65536);
      avState.round += 1;
      dealAvalon(activeRooms.avalon ? activeRooms.avalon.seed : null, avState.round);
      showToast('⚔️ 阿瓦隆已重新洗牌！請各自點座號查看身分與夜晚情報');
    });
    $('btn-av-create-room').addEventListener('click', () => {
      const btn = $('av-room-bar').querySelector('[data-create-room], [data-room-qr]');
      if (btn) btn.click();
    });
    $('btn-av-all-cards').addEventListener('click', () => {
      soundFX.click();
      const html = Object.values(AVALON_ROLES)
        .map(
          (r) => `
        <div class="role-ability-card ${r.team === 'evil' ? 'team-evil' : 'team-good'}" style="margin-bottom:10px;">
          <div class="rac-head"><span class="rac-title">${r.emoji} ${r.name}</span><span class="badge-pill">${r.teamLabel}</span></div>
          <p class="rac-desc">${r.ability}</p>
          <p class="rac-tip">${r.tip}</p>
        </div>`
        )
        .join('');
      openActionModal('🃏 阿瓦隆｜全部角色能力說明卡', html);
    });
    $('btn-av-auto-intro').addEventListener('click', () => {
      soundFX.unlock();
      avState.autoSeqCancelled = false;
      const introSteps = getAvalonVoiceSteps().filter((s) => s.id !== 'assassin');
      runAutoVoiceSequence(introSteps, $('av-voice-status'), $('av-voice-steps'), () => avState.autoSeqCancelled);
    });
    $('btn-av-voice-stop').addEventListener('click', () => {
      avState.autoSeqCancelled = true;
      voiceNarrator.stop();
      $('av-voice-status').textContent = '⏹️ 已停止語音引導。';
      $('av-voice-steps').querySelectorAll('.voice-step-btn').forEach((b) => b.classList.remove('speaking'));
    });
    $('av-host-tabs')?.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundFX.click();
        avState.hostMode = btn.dataset.avhost;
        avState.hostRevealed = false;
        $('av-host-tabs').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
        renderAvalonUI();
        showToast(avState.hostMode === 'host' ? '👑 真人裁判模式：已開啟裁判偷看全體身分卡！' : '🤖 電腦語音主持模式：主揪可安心下場同玩！');
      });
    });

    $('btn-av-host-peek')?.addEventListener('click', () => {
      soundFX.flip();
      avState.hostRevealed = !avState.hostRevealed;
      renderAvalonUI();
    });

    $('btn-av-reveal-all').addEventListener('click', () => { soundFX.flip(); openAvalonRevealModal(); });
  }

  /* ==========================================================================
   * GAME 11: 🧩 Emoji 猜謎（速答計分 ＋ 無限重猜 ＋ 匿名錯答 Top 3 ＋ 諧音梗🍬🐺）
   * ========================================================================== */
  const emojiState = {
    hostMode: 'hostless', // hostless (電腦主持自動判分) | host (真人主持偷看謎底)
    hostPeeked: false,
    catId: 'all',
    customRiddles: [],
    deck: [],
    idx: 0,
    players: [{ name: '🙋 我（自己猜）', score: 0 }],
    activePlayerIdx: 0,
    secondsLeft: 45,
    timerId: null,
    solvedByCurrentRound: false,
    wrongCounts: new Map(), // 匿名計數：只存 { 錯答字串 => 人數 }，絕不存是誰猜的！
    top3Shown: false,
    answerRevealed: false
  };

  function stopEmojiTimer() {
    if (emojiState.timerId) {
      clearInterval(emojiState.timerId);
      emojiState.timerId = null;
    }
  }

  function getEmojiSpeedPoints() {
    const elapsed = 45 - emojiState.secondsLeft;
    if (elapsed <= 10) return 5;
    if (elapsed <= 20) return 4;
    if (elapsed <= 30) return 3;
    if (emojiState.secondsLeft > 0) return 2;
    return 1;
  }

  function normalizeEmojiGuess(str) {
    return normalizeSongGuess(str);
  }

  function buildEmojiDeck(seedOverride = null) {
    const all = [...emojiState.customRiddles, ...EMOJI_RIDDLES];
    const filtered = emojiState.catId === 'all' ? all : all.filter((r) => r.cat === emojiState.catId || r.isCustom);
    const base = filtered.length ? filtered : all;

    if (seedOverride !== null) {
      emojiState.deck = seededShuffle(base, seedOverride, 77);
    } else {
      // 保留經典第一題 🍬🐺 螳螂在開頭讓大家第一次打開就爆笑，其餘隨機洗牌！
      const iconic = base.find((r) => r.id === 'e_p1');
      const rest = base.filter((r) => r.id !== 'e_p1').sort(() => Math.random() - 0.5);
      emojiState.deck = iconic ? [iconic, ...rest] : rest;
    }
    emojiState.idx = 0;
    loadEmojiQuestion();
  }

  function currentEmojiRiddle() {
    if (!emojiState.deck.length) buildEmojiDeck();
    return emojiState.deck[emojiState.idx % emojiState.deck.length];
  }

  function startEmojiQuestionTimer() {
    stopEmojiTimer();
    emojiState.secondsLeft = 45;
    updateEmojiSpeedBar();
    emojiState.timerId = setInterval(() => {
      if (emojiState.answerRevealed) {
        stopEmojiTimer();
        return;
      }
      emojiState.secondsLeft = Math.max(0, emojiState.secondsLeft - 1);
      updateEmojiSpeedBar();
      if (emojiState.secondsLeft <= 5 && emojiState.secondsLeft > 0) {
        soundFX.countdownPulse(emojiState.secondsLeft);
      } else if (emojiState.secondsLeft === 0) {
        stopEmojiTimer();
        soundFX.timeUp();
        updateEmojiSpeedBar();
        showToast('⏱️ 進入 1 分區！💡 線索提示已解鎖！也可先按「😂 公布錯答 Top 3」！');
      }
    }, 1000);
  }

  function updateEmojiSpeedBar() {
    const pts = getEmojiSpeedPoints();
    $('emoji-timer-text').textContent = emojiState.secondsLeft > 0 ? `⏱️ 剩餘 ${emojiState.secondsLeft} 秒` : '⏱️ 進入 1 分區（提示已解鎖！）';
    $('emoji-points-badge').textContent = `⚡ 現在猜對可得 ＋${pts} 分！`;
    const hintBtn = $('btn-emoji-hint');
    if (hintBtn) {
      const locked = pts > 1 && !emojiState.answerRevealed;
      hintBtn.disabled = locked;
      hintBtn.classList.toggle('accent-chip', !locked);
      hintBtn.textContent = locked
        ? `🔒 1分時解鎖提示（剩 ${emojiState.secondsLeft}s）`
        : '💡 看線索提示（已解鎖）';
    }
  }

  function renderEmojiScoreboard() {
    $('emoji-p-val').textContent = String(emojiState.players.length);
    if (emojiState.activePlayerIdx >= emojiState.players.length) emojiState.activePlayerIdx = 0;
    const grid = $('emoji-scoreboard');
    grid.innerHTML = emojiState.players
      .map(
        (p, i) => `
      <div class="score-team-card" style="${i === emojiState.activePlayerIdx ? 'border-color:var(--primary);box-shadow:inset 0 0 0 1.5px var(--primary);' : ''}">
        <input type="text" value="${escapeHtml(p.name)}" data-epname="${i}" maxlength="12" aria-label="玩家名稱"/>
        <div class="score-team-bottom">
          <span class="score-val">${p.score} 分</span>
          <button type="button" class="chip-btn ${i === emojiState.activePlayerIdx ? 'accent-chip' : ''}" data-eppick="${i}">
            ${i === emojiState.activePlayerIdx ? '🎯 答題中' : '換他答'}
          </button>
        </div>
      </div>`
      )
      .join('');
    grid.querySelectorAll('[data-epname]').forEach((inp) => {
      inp.addEventListener('input', () => { emojiState.players[Number(inp.dataset.epname)].name = inp.value; });
    });
    grid.querySelectorAll('[data-eppick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundFX.click();
        emojiState.activePlayerIdx = Number(btn.dataset.eppick);
        renderEmojiScoreboard();
      });
    });
  }

  function renderEmojiHostCard() {
    const isHost = emojiState.hostMode === 'host';
    $('emoji-host-tabs').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.dataset.ehost === emojiState.hostMode));
    $('emoji-host-secret-card').classList.toggle('hidden', !isHost);
    if (isHost) {
      const r = currentEmojiRiddle();
      $('emoji-host-secret-body').innerHTML = emojiState.hostPeeked
        ? `✨ 正解：<strong>${escapeHtml(r.answer)}</strong><br/><small>${escapeHtml(r.explain)}</small>`
        : '🔒 已隱藏謎底（真人主持人點右上角偷看）';
    }
  }

  function renderEmojiWrongTop3() {
    const r = currentEmojiRiddle();
    // 優先取現場大家真實猜的匿名錯答（只記文字與人數，絕不記是誰！）
    const entries = Array.from(emojiState.wrongCounts.entries()).map(([text, count]) => ({ text, count, real: true }));
    entries.sort((a, b) => b.count - a.count);

    // 若現場錯答少於 3 個（例如單人玩或大家太聰明），補入該題常見爆笑腦洞讓 Top 3 更有梗！
    const usedSet = new Set(entries.map((e) => e.text));
    const fallbackCounts = [3, 2, 1];
    let fbIdx = 0;
    for (const fw of r.funnyWrongs || []) {
      if (entries.length >= 3) break;
      if (!usedSet.has(fw)) {
        entries.push({ text: fw, count: fallbackCounts[fbIdx++] || 1, real: false });
        usedSet.add(fw);
      }
    }

    const medals = ['🥇', '🥈', '🥉'];
    $('emoji-wrong-top3-list').innerHTML = entries
      .slice(0, 3)
      .map(
        (item, idx) => `
      <div class="wrong-top3-row">
        <span>${medals[idx]} 「${escapeHtml(item.text)}」</span>
        <span class="badge-pill">${item.real ? `${item.count} 人猜這個！` : `經典腦洞・${item.count} 票`}</span>
      </div>`
      )
      .join('');
    $('emoji-wrong-top3-card').classList.remove('hidden');
  }

  function revealEmojiAnswer() {
    stopEmojiTimer();
    emojiState.answerRevealed = true;
    const r = currentEmojiRiddle();
    $('emoji-reveal-answer').textContent = r.answer;
    $('emoji-reveal-explain').textContent = r.explain;
    $('emoji-reveal-card').classList.remove('hidden');
    soundFX.win();
    triggerConfetti(75);
  }

  function loadEmojiQuestion() {
    const r = currentEmojiRiddle();
    if (!r) return;
    emojiState.wrongCounts.clear();
    emojiState.top3Shown = false;
    emojiState.answerRevealed = false;
    emojiState.solvedByCurrentRound = false;
    emojiState.hostPeeked = false;

    $('emoji-cat-badge').textContent = r.catLabel;
    $('emoji-round-badge').textContent = `第 ${emojiState.idx + 1} / ${emojiState.deck.length} 題`;
    $('emoji-big-display').textContent = r.emojis;
    $('emoji-hint-box').classList.add('hidden');
    $('emoji-wrong-top3-card').classList.add('hidden');
    $('emoji-reveal-card').classList.add('hidden');
    $('input-emoji-guess').value = '';
    const fb = $('emoji-guess-feedback');
    fb.className = 'music-guess-feedback';
    fb.textContent = '💡 越快猜對分越高！猜錯不扣分、可無限次重猜，系統會匿名統計「最夯錯答 Top 3」！';

    renderEmojiHostCard();
    startEmojiQuestionTimer();
  }

  function setupEmojiGame() {
    const catWrap = $('emoji-cat-chips');
    const renderCatChips = () => {
      catWrap.innerHTML = EMOJI_RIDDLE_CATS.map(
        (c) => `<button type="button" class="age-chip ${c.id === emojiState.catId ? 'active' : ''}" data-ecat="${c.id}">${c.label}</button>`
      ).join('');
      catWrap.querySelectorAll('[data-ecat]').forEach((b) => {
        b.addEventListener('click', () => {
          soundFX.click();
          emojiState.catId = b.dataset.ecat;
          renderCatChips();
          buildEmojiDeck(activeRooms.emoji ? activeRooms.emoji.seed : null);
        });
      });
    };
    renderCatChips();
    renderEmojiScoreboard();
    buildEmojiDeck();
    stopEmojiTimer(); // 首頁初始化時不背景跑倒數，真正進入題目再開始或互動即跑

    const refreshEmojiRoomBar = () =>
      renderRoomBar('emoji', 'emoji-room-bar', {
        getCreateOpts: () => ({
          playerCount: Math.max(2, emojiState.players.length),
          modeOpt: EMOJI_RIDDLE_CATS.findIndex((c) => c.id === emojiState.catId)
        }),
        onRoundChange: (room) => {
          emojiState.idx = (room.round - 1) % Math.max(1, emojiState.deck.length);
          loadEmojiQuestion();
        }
      });
    refreshEmojiRoomBar();

    $('emoji-host-tabs').querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundFX.click();
        emojiState.hostMode = btn.dataset.ehost;
        emojiState.hostPeeked = false;
        renderEmojiHostCard();
      });
    });

    $('btn-emoji-host-peek').addEventListener('click', () => {
      soundFX.flip();
      emojiState.hostPeeked = !emojiState.hostPeeked;
      renderEmojiHostCard();
    });

    $('btn-emoji-hint').addEventListener('click', () => {
      if (getEmojiSpeedPoints() > 1 && !emojiState.answerRevealed) {
        soundFX.no();
        showToast(`🔒 線索提示已上鎖！需等到剩 1 分得分時（剩 ${emojiState.secondsLeft} 秒）才能查看喔！`);
        return;
      }
      soundFX.hint();
      const r = currentEmojiRiddle();
      const box = $('emoji-hint-box');
      box.innerHTML = `<strong>💡 線索提示（${Array.from(r.answer).length} 個字）：</strong>${escapeHtml(r.hint)}`;
      box.classList.remove('hidden');
    });

    $('form-emoji-guess').addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = $('input-emoji-guess');
      const raw = inp.value.trim();
      if (!raw) return;
      const r = currentEmojiRiddle();
      const normGuess = normalizeEmojiGuess(raw);
      const validList = [r.answer, ...(r.aliases || [])].map(normalizeEmojiGuess);
      const fb = $('emoji-guess-feedback');

      if (validList.includes(normGuess)) {
        const pts = getEmojiSpeedPoints();
        const player = emojiState.players[emojiState.activePlayerIdx] || emojiState.players[0];
        player.score += pts;
        emojiState.solvedByCurrentRound = true;
        renderEmojiScoreboard();
        soundFX.win();
        fb.className = 'music-guess-feedback ok';
        fb.textContent = `🎉 太神啦！${player.name} 秒猜答對 ＋${pts} 分！快先按「😂 先公布錯答 Top 3」看看大家有多搞笑再翻正解！`;
        inp.value = '';
        // 自動先跳出「匿名最夯錯答 Top 3」，讓大家笑完再一鍵翻正解與解說！
        emojiState.top3Shown = true;
        renderEmojiWrongTop3();
        stopEmojiTimer();
      } else {
        // 猜錯無限重猜，匿名紀錄錯答次數（絕對不記錄是誰猜的！）
        emojiState.wrongCounts.set(raw, (emojiState.wrongCounts.get(raw) || 0) + 1);
        soundFX.no();
        fb.className = 'music-guess-feedback wrong';
        fb.textContent = `😂 還沒猜中喔（已匿名收入搞笑錯答庫，放心繼續無限再猜！）`;
        inp.value = '';
        inp.focus();
      }
    });

    $('btn-emoji-show-top3').addEventListener('click', () => {
      soundFX.hint();
      stopEmojiTimer();
      emojiState.top3Shown = true;
      renderEmojiWrongTop3();
      showToast('😂 先笑完匿名錯答 Top 3，再點下方翻正解與解說！');
    });

    $('btn-emoji-reveal-after-laugh').addEventListener('click', () => {
      revealEmojiAnswer();
    });

    $('btn-emoji-next').addEventListener('click', () => {
      soundFX.click();
      emojiState.idx = (emojiState.idx + 1) % emojiState.deck.length;
      if (activeRooms.emoji) {
        activeRooms.emoji.round = emojiState.idx + 1;
        refreshEmojiRoomBar();
      }
      loadEmojiQuestion();
    });

    $('btn-emoji-p-minus').addEventListener('click', () => {
      if (emojiState.players.length <= 1) return;
      soundFX.click();
      emojiState.players.pop();
      renderEmojiScoreboard();
    });
    $('btn-emoji-p-plus').addEventListener('click', () => {
      if (emojiState.players.length >= 16) return;
      soundFX.click();
      const idx = emojiState.players.length + 1;
      if (emojiState.players.length === 1 && emojiState.players[0].name === '🙋 我（自己猜）') {
        emojiState.players[0].name = '1 號玩家';
      }
      emojiState.players.push({ name: `${idx} 號玩家`, score: 0 });
      renderEmojiScoreboard();
    });
    $('btn-emoji-reset-score').addEventListener('click', () => {
      soundFX.click();
      emojiState.players.forEach((p) => { p.score = 0; });
      renderEmojiScoreboard();
      showToast('已重置積分！');
    });

    $('btn-emoji-add-custom').addEventListener('click', () => {
      soundFX.click();
      openActionModal(
        '✨ 自訂一題 Emoji 猜謎考大家',
        `
        <form class="action-form-stack" id="form-add-emoji">
          <label>輸入 2～5 個表情符號（Emoji）
            <input type="text" class="action-input" id="em-in-emojis" placeholder="例如：🍦🐱" maxlength="16" required />
          </label>
          <label>正確答案
            <input type="text" class="action-input" id="em-in-answer" placeholder="例如：冰淇淋貓／諧音謎底" maxlength="20" required />
          </label>
          <label>爆笑解說（翻牌時顯示）
            <input type="text" class="action-input" id="em-in-explain" placeholder="解釋一下這個超鬧的梗！" maxlength="60" required />
          </label>
          <button type="submit" class="btn btn-primary btn-block">加入並立刻出這題！</button>
        </form>`
      );
      $('form-add-emoji').addEventListener('submit', (e) => {
        e.preventDefault();
        emojiState.customRiddles.unshift({
          id: 'ce_' + Date.now(),
          isCustom: true,
          cat: 'pun',
          catLabel: '✨ 玩家自創題',
          emojis: $('em-in-emojis').value.trim(),
          answer: $('em-in-answer').value.trim(),
          aliases: [$('em-in-answer').value.trim()],
          hint: '這是現場玩家剛發明的腦洞題！',
          explain: $('em-in-explain').value.trim(),
          funnyWrongs: ['完全猜不到', '太難了吧', '腦洞好大']
        });
        closeActionModal();
        buildEmojiDeck();
        showToast('✨ 自訂 Emoji 題已上線！');
      });
    });
  }

  // 啟動所有 10 款加碼遊戲事件監聽（連同誰是臥底共 11 款！）
  setupMusicGame();
  setupSyncGame();
  setupBombGame();
  setupTurtleGame();
  setupRhythmGame();
  setupNeverGame();
  setupMemeGame();
  setupWerewolfGame();
  setupAvalonGame();
  setupEmojiGame();

  // 對外暴露：當從首頁或網址 `?room=...` 加入某款遊戲的房間時调用，以及切換視圖時的清理
  return {
    stopAllActivities() {
      stopMusicPlayback();
      stopSyncTimer();
      stopRhythmMetronome();
      stopMemeTimer();
      stopEmojiTimer();
      wwState.autoSeqCancelled = true;
      avState.autoSeqCancelled = true;
      voiceNarrator.stop();
    },

    onEnterGame(gameId) {
      if (gameId === 'emoji' && !emojiState.answerRevealed && !emojiState.top3Shown) {
        startEmojiQuestionTimer();
      }
    },

    joinPartyRoom(decoded, initialRound = 1) {
      const g = decoded.gameId;
      activeRooms[g] = { ...decoded, round: Math.max(1, initialRound) };

      if (g === 'music') {
        const playlistBits = decoded.modeOpt & 3;
        musicState.mode = playlistBits === 0 ? 'alternate' : playlistBits === 1 ? 'random' : 'custom_age';
        musicState.judgeMode = (decoded.modeOpt & 4) !== 0 ? 'host' : 'hostless';
        syncMusicModeTabs();
        buildMusicDeck(decoded.seed);
        musicState.index = (activeRooms.music.round - 1) % Math.max(1, musicState.deck.length);
        renderCurrentSong();
        renderRoomBar('music', 'music-room-bar', {
          getCreateOpts: () => ({
            playerCount: musicState.teams.length,
            modeOpt:
              (musicState.mode === 'alternate' ? 0 : musicState.mode === 'random' ? 1 : 2) |
              (musicState.judgeMode === 'host' ? 4 : 0)
          }),
          onRoundChange: (r) => {
            musicState.index = (r.round - 1) % Math.max(1, musicState.deck.length);
            renderCurrentSong();
          }
        });
        // 入房立刻邀請提供年齡與性別，客製化猜歌曲目！
        setTimeout(() => openMusicProfileCheckin(activeRooms.music), 300);
      } else if (g === 'sync') {
        syncState.playerCount = decoded.playerCount;
        syncState.mode = decoded.modeOpt === 1 ? 'pose' : 'voice';
        syncState.idx = activeRooms.sync.round - 1;
        $('sync-mode-tabs').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.dataset.smode === syncState.mode));
        refreshSyncRoomBar();
        renderSyncPrompt();
      } else if (g === 'bomb') {
        bombState.playerCount = decoded.playerCount;
        bombState.maxNum = decoded.modeOpt === 1 ? 500 : 100;
        renderBombPlayersGrid();
        resetBombRound(decoded.seed, activeRooms.bomb.round);
        renderRoomBar('bomb', 'bomb-room-bar', {
          getCreateOpts: () => ({ playerCount: bombState.playerCount, modeOpt: decoded.modeOpt }),
          onRoundChange: (r) => resetBombRound(r.seed, r.round)
        });
      } else if (g === 'turtle') {
        turtleState.role = decoded.modeOpt === 1 ? 'player' : 'hostless';
        turtleState.idx = activeRooms.turtle.round - 1;
        turtleState.aiLogs = [];
        renderRoomBar('turtle', 'turtle-room-bar', {
          getCreateOpts: () => ({ playerCount: decoded.playerCount, modeOpt: decoded.modeOpt }),
          onRoundChange: (r) => { turtleState.idx = r.round - 1; turtleState.aiLogs = []; renderTurtleUI(); }
        });
        renderTurtleUI();
      } else if (g === 'rhythm') {
        rhythmState.playerCount = decoded.playerCount;
        if (decoded.modeOpt > 0) {
          rhythmState.mode = 'multiple';
          rhythmState.forbiddenN = decoded.modeOpt;
        } else {
          rhythmState.mode = 'park';
        }
        rhythmState.parkIdx = activeRooms.rhythm.round - 1;
        $('rhythm-mode-tabs').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.dataset.rmode === rhythmState.mode));
        renderRoomBar('rhythm', 'rhythm-room-bar', {
          getCreateOpts: () => ({ playerCount: rhythmState.playerCount, modeOpt: decoded.modeOpt }),
          onRoundChange: (r) => { rhythmState.parkIdx = r.round - 1; renderRhythmConfig(); }
        });
        renderRhythmConfig();
      } else if (g === 'never') {
        neverState.playerCount = 1; // 各自手機進房時預設顯示自己專屬的 5 根手指！
        neverState.players[0] = { name: '🙋 我的 5 根手指', fingers: [true, true, true, true, true] };
        neverState.catId = (NEVER_CATEGORIES[decoded.modeOpt] || NEVER_CATEGORIES[0]).id;
        neverState.idx = activeRooms.never.round - 1;
        renderRoomBar('never', 'never-room-bar', {
          getCreateOpts: () => ({ playerCount: decoded.playerCount, modeOpt: decoded.modeOpt }),
          onRoundChange: (r) => { neverState.idx = r.round - 1; renderNeverUI(); }
        });
        renderNeverUI();
      } else if (g === 'meme') {
        memeState.playerCount = decoded.playerCount;
        memeState.idx = activeRooms.meme.round - 1;
        memeState.round = activeRooms.meme.round;
        refreshMemeRoomBar();
        renderMemeUI();
      } else if (g === 'werewolf') {
        wwState.playerCount = Math.min(12, Math.max(6, decoded.playerCount));
        wwState.useHunter = (decoded.modeOpt & 1) !== 0;
        wwState.useGuard = (decoded.modeOpt & 2) !== 0;
        wwState.round = activeRooms.werewolf.round;
        $('chk-ww-hunter').checked = wwState.useHunter;
        $('chk-ww-guard').checked = wwState.useGuard;
        dealWerewolf(decoded.seed, wwState.round);
        renderRoomBar('werewolf', 'ww-room-bar', {
          getCreateOpts: () => ({ playerCount: wwState.playerCount, modeOpt: decoded.modeOpt }),
          onRoundChange: (r) => { wwState.round = r.round; dealWerewolf(r.seed, r.round); }
        });
      } else if (g === 'avalon') {
        avState.playerCount = Math.min(10, Math.max(5, decoded.playerCount));
        avState.usePM = (decoded.modeOpt & 1) !== 0;
        avState.useMordred = (decoded.modeOpt & 2) !== 0;
        avState.useOberon = (decoded.modeOpt & 4) !== 0;
        avState.round = activeRooms.avalon.round;
        $('chk-av-pm').checked = avState.usePM;
        $('chk-av-mordred').checked = avState.useMordred;
        $('chk-av-oberon').checked = avState.useOberon;
        dealAvalon(decoded.seed, avState.round);
        renderRoomBar('avalon', 'av-room-bar', {
          getCreateOpts: () => ({ playerCount: avState.playerCount, modeOpt: decoded.modeOpt }),
          onRoundChange: (r) => { avState.round = r.round; dealAvalon(r.seed, r.round); }
        });
      } else if (g === 'emoji') {
        const cat = EMOJI_RIDDLE_CATS[decoded.modeOpt] || EMOJI_RIDDLE_CATS[0];
        emojiState.catId = cat.id;
        buildEmojiDeck(decoded.seed);
        emojiState.idx = (activeRooms.emoji.round - 1) % Math.max(1, emojiState.deck.length);
        loadEmojiQuestion();
        renderRoomBar('emoji', 'emoji-room-bar', {
          getCreateOpts: () => ({ playerCount: Math.max(2, emojiState.players.length), modeOpt: decoded.modeOpt }),
          onRoundChange: (r) => {
            emojiState.idx = (r.round - 1) % Math.max(1, emojiState.deck.length);
            loadEmojiQuestion();
          }
        });
      }
    }
  };
}
