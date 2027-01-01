/**
 * 派對遊戲盒（10 合 1 全家聚會 PWA）主控制程式
 * - 10 款遊戲統一大廳、4 套視覺風格模板、3 種 AI 圖片卡片風格（可愛 / 酷炫動畫 / 爆笑）
 * - 雙聲道配樂（BGM）＋ 音效（SFX）獨立開關 ＋ 倒數計時配樂
 * - 每個遊戲專屬「圖卡＋中文人聲解說（可一鍵跳過）」與「完整詳細規則＋iPhone 做成 App 教學」
 * - 誰是臥底完整流程（單機輪流傳閱 ＋ 開房間 6 碼/QR 同步 ＋ 每人限 3 次詞窮靈感提示！）
 */

import {
  BUILTIN_CATEGORIES,
  loadCustomPairs,
  saveCustomPairs,
  getPairsByCategoryIds,
  getBuiltinCategoryMask,
  getDescribeHint
} from './words.js';
import {
  MAX_PLAYER_HINTS,
  getRecommendedRoles,
  validateRoleConfig,
  resetUsedPairs,
  getUnusedCount,
  createLocalGame,
  consumePlayerHint,
  evaluateGameWinner,
  eliminatePlayer,
  resolveBlankGuess,
  encodeRoomCode,
  decodeRoomCode,
  computeSyncedRound
} from './game-engine.js';
import {
  PARTY_CATEGORIES,
  PARTY_GAMES,
  ALL_GAME_RULES,
  decodePartyRoom,
  buildPartyShareUrl
} from './room-sync.js';
import { GAME_GUIDES } from './game-guides.js';
import { soundFX, voiceNarrator } from './sound.js';
import { renderQRSvg } from './qr.js';
import { initExtraGames } from './games-extra.js';
import { initWanpaiGamesA } from './games-wanpai-a.js';
import { initWanpaiGamesB } from './games-wanpai-b.js';
import { initPunGame } from './game-pun.js';
import { initChorusGame } from './game-chorus.js';
import { initPartyToolbox } from './toolbox.js';

const THEME_KEY = 'partybox_theme_v2';
const ART_STYLE_KEY = 'partybox_art_v2';
const NAMES_KEY = 'undercover_saved_names_v1';
const SKIP_GUIDE_KEY = 'partybox_skip_guides_v1';
const IOS_BANNER_DISMISSED_KEY = 'partybox_ios_banner_dismissed_v1';

const THEMES = {
  party: { name: '🎉 可愛派對桌遊', short: '🎨 可愛派對', color: '#fff8ee' },
  agent: { name: '🕶️ 機密特務霓虹', short: '🎨 機密特務', color: '#070b14' },
  glass: { name: '🧊 極簡琉璃 iOS', short: '🎨 極簡琉璃', color: '#eef2f8' },
  nightmarket: { name: '🏮 台味熱鬧夜市', short: '🎨 台味夜市', color: '#170d16' }
};

const ART_STYLES = {
  cute: { name: '🎀 可愛插畫', img: './assets/style_cute.jpg' },
  anime: { name: '⚡ 酷炫動畫', img: './assets/style_anime.jpg' },
  funny: { name: '🤣 爆笑搞笑', img: './assets/style_funny.jpg' }
};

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
 * Toast & Confetti
 * ============================================================================ */
let toastTimer = null;
function showToast(msg, duration = 2600) {
  const el = $('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), duration);
}

function triggerConfetti(count = 80) {
  const canvas = $('confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const colors = ['#ff595e', '#ffca3a', '#22d3ee', '#34d399', '#a855f7', '#fb923c'];
  const pieces = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * 140,
    w: 7 + Math.random() * 7,
    h: 5 + Math.random() * 5,
    color: colors[Math.floor(Math.random() * colors.length)],
    vx: (Math.random() - 0.5) * 4,
    vy: 2.6 + Math.random() * 4.2,
    rot: Math.random() * Math.PI * 2,
    vr: (Math.random() - 0.5) * 0.2
  }));

  let frame = 0;
  function step() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;
    for (const p of pieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.05;
      p.rot += p.vr;
      if (p.y < canvas.height + 24) alive = true;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    if (alive && frame++ < 190) requestAnimationFrame(step);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  requestAnimationFrame(step);
}

/* ============================================================================
 * 通用動態彈窗 & QR 邀請彈窗
 * ============================================================================ */
function openActionModal(title, bodyHtml) {
  $('action-modal-title').textContent = title;
  $('action-modal-body').innerHTML = bodyHtml;
  $('modal-action').classList.remove('hidden');
}

function closeActionModal() {
  $('modal-action').classList.add('hidden');
}

let currentQrShare = { code: '', url: '', label: '' };
function openQrModal(code, url, label = '派對房間') {
  currentQrShare = { code, url, label };
  $('qr-modal-game-label').textContent = label;
  $('qr-modal-code').textContent = code;
  $('qr-svg-container').innerHTML = renderQRSvg(url);
  $('modal-qr').classList.remove('hidden');
}

async function copyOrShareLink(url, code, label, preferShare = false) {
  if (preferShare && navigator.share) {
    try {
      await navigator.share({
        title: `來玩「${label}」！`,
        text: `房間代碼：${code}，點擊連結直接加入同玩！`,
        url
      });
      return;
    } catch {
      // 使用者取消則改走複製
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    showToast('已複製房間邀請連結，快貼到 LINE 群組！');
  } catch {
    showToast(`請分享代碼：${code}`);
  }
}

/* ============================================================================
 * 4 套視覺風格模板 & 3 款 AI 圖片卡片風格
 * ============================================================================ */
function applyTheme(themeId) {
  const valid = THEMES[themeId] ? themeId : 'party';
  document.documentElement.setAttribute('data-theme', valid);
  $('meta-theme-color')?.setAttribute('content', THEMES[valid].color);
  $('home-current-theme-name').textContent = `目前：${THEMES[valid].name}`;
  $('home-theme-chip').textContent = THEMES[valid].short;
  $('theme-cards-grid')?.querySelectorAll('.theme-option').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.themePick === valid);
  });
  try { localStorage.setItem(THEME_KEY, valid); } catch {}
}

function applyArtStyle(artId) {
  const valid = ART_STYLES[artId] ? artId : 'cute';
  document.documentElement.setAttribute('data-art', valid);
  const heroImg = $('home-hero-img');
  if (heroImg) heroImg.src = ART_STYLES[valid].img;
  $('art-style-switcher')?.querySelectorAll('.art-pill').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.art === valid);
  });
  try { localStorage.setItem(ART_STYLE_KEY, valid); } catch {}
}

/* ============================================================================
 * 每個遊戲專屬「可愛圖卡 ＋ 中文人聲解說」（可跳過！）
 * ============================================================================ */
const guideState = {
  gameId: 'uc',
  cardIdx: 0,
  autoPlaying: false
};

function getSkippedGuides() {
  try {
    const raw = localStorage.getItem(SKIP_GUIDE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function setGuideSkipped(gameId, skip) {
  const map = getSkippedGuides();
  map[gameId] = Boolean(skip);
  try { localStorage.setItem(SKIP_GUIDE_KEY, JSON.stringify(map)); } catch {}
}

function closeGuideModal() {
  guideState.autoPlaying = false;
  voiceNarrator.stop();
  $('modal-guide').classList.add('hidden');
}

function renderGuideCard() {
  const g = GAME_GUIDES[guideState.gameId];
  if (!g) return;
  const card = g.cards[guideState.cardIdx];
  $('guide-modal-title').textContent = `${g.gameTitle}｜圖卡解說`;
  $('guide-modal-sub').textContent = g.subtitle;
  $('guide-svg-wrap').innerHTML = card.svg;
  $('guide-card-title').textContent = card.title;
  $('guide-card-desc').textContent = card.desc;

  $('guide-dots').innerHTML = g.cards
    .map((_, i) => `<button type="button" class="guide-dot ${i === guideState.cardIdx ? 'active' : ''}" data-gdot="${i}" aria-label="第 ${i + 1} 張"></button>`)
    .join('');
  $('guide-dots').querySelectorAll('.guide-dot').forEach((d) => {
    d.addEventListener('click', () => {
      soundFX.click();
      guideState.autoPlaying = false;
      voiceNarrator.stop();
      guideState.cardIdx = Number(d.dataset.gdot);
      renderGuideCard();
    });
  });

  $('btn-guide-prev').disabled = guideState.cardIdx === 0;
  $('btn-guide-next').textContent =
    guideState.cardIdx === g.cards.length - 1 ? '🚀 懂了！開始遊戲' : '下一張 ▶';
  $('chk-guide-auto-skip').checked = Boolean(getSkippedGuides()[guideState.gameId]);
}

function playGuideVoiceFromCurrent() {
  const g = GAME_GUIDES[guideState.gameId];
  if (!g) return;
  if (!voiceNarrator.isSupported()) {
    showToast('目前瀏覽器不支援語音合成，請直接看上方可愛圖卡說明！');
    return;
  }
  if (voiceNarrator.speaking) {
    guideState.autoPlaying = false;
    voiceNarrator.stop();
    $('btn-guide-speak').textContent = '🎙️ 播放人聲解說（自動連播圖卡）';
    return;
  }

  guideState.autoPlaying = true;
  const speakCard = (idx) => {
    if (!guideState.autoPlaying || idx >= g.cards.length) {
      guideState.autoPlaying = false;
      $('btn-guide-speak').textContent = '🎙️ 重新播放人聲解說';
      return;
    }
    guideState.cardIdx = idx;
    renderGuideCard();
    const prefix = idx === 0 ? `${g.voiceIntro} ` : '';
    voiceNarrator.speak(prefix + g.cards[idx].voice, {
      onStateChange: (isSpeaking) => {
        $('btn-guide-speak').textContent = isSpeaking ? '⏸️ 停止人聲解說' : '🎙️ 播放人聲解說（自動連播圖卡）';
      },
      onEnd: () => {
        if (guideState.autoPlaying && idx + 1 < g.cards.length) {
          setTimeout(() => speakCard(idx + 1), 350);
        } else {
          guideState.autoPlaying = false;
          $('btn-guide-speak').textContent = '🎙️ 重新播放人聲解說';
        }
      }
    });
  };
  speakCard(guideState.cardIdx);
}

function openGameGuide(gameId, force = false) {
  if (!GAME_GUIDES[gameId]) return;
  if (!force && getSkippedGuides()[gameId]) return;
  guideState.gameId = gameId;
  guideState.cardIdx = 0;
  guideState.autoPlaying = false;
  voiceNarrator.stop();
  $('btn-guide-speak').textContent = '🎙️ 播放人聲解說（自動連播圖卡）';
  renderGuideCard();
  $('modal-guide').classList.remove('hidden');
}

/* ============================================================================
 * 全 10 款遊戲詳細文字規則 ＋ iPhone 加入主畫面變成 App 教學
 * ============================================================================ */
function renderIosGuideHtml() {
  return `
    <div class="ios-guide-hero">
      <img src="./icons/apple-touch-icon.png" alt="派對遊戲盒 App 圖示" />
      <div>
        <h4>把連結變成 iPhone 桌面專屬 App！</h4>
        <p>免下載 App Store，加入主畫面後全螢幕運行、圖示超帥，而且開過一次斷網照樣玩 26 款遊戲！</p>
      </div>
    </div>
    <ol class="ios-steps">
      <li><span class="ios-step-num">1</span><div><strong>用 iPhone 的 Safari 瀏覽器開啟網址</strong><p>（若是從 LINE 或 IG 點進來的，請先點右下角「以預設瀏覽器／Safari 開啟」）</p></div></li>
      <li><span class="ios-step-num">2</span><div><strong>點擊畫面正下方工具列的「分享」圖示 ⬆️</strong><p>就是一個方框加上向上箭頭的按鈕。</p></div></li>
      <li><span class="ios-step-num">3</span><div><strong>往下滑找到並點選「加入主畫面」➕</strong><p>可確認名稱為「派對遊戲盒」。</p></div></li>
      <li><span class="ios-step-num">4</span><div><strong>點右上角「新增」大功告成！🎉</strong><p>回到 iPhone 主畫面就能像原生 App 一樣一秒啟動，支援動態島與全螢幕！</p></div></li>
    </ol>
    <div class="rule-warning">💡 Android 手機同樣支援：Chrome 開啟網址 → 右上角「⋮」→「安裝應用程式」或「加到主畫面」即可！</div>
  `;
}

function openRulesModal(activeTab = 'uc') {
  const tabs = [
    ...PARTY_GAMES.map((g) => ({ id: g.id, label: `${g.emoji} ${g.title}` })),
    { id: 'ios', label: '📲 iPhone 做成 App' }
  ];
  const tabBar = $('rules-tabs');
  tabBar.innerHTML = tabs
    .map((t) => `<button type="button" class="${t.id === activeTab ? 'active' : ''}" data-rule-tab="${t.id}">${t.label}</button>`)
    .join('');

  const renderRuleBody = (tabId) => {
    const body = $('rules-modal-body');
    if (tabId === 'ios') {
      body.innerHTML = renderIosGuideHtml();
      return;
    }
    const r = ALL_GAME_RULES[tabId] || ALL_GAME_RULES.uc;
    body.innerHTML = `
      <div class="rule-block">
        <h4>${escapeHtml(r.title)}</h4>
        <span class="badge-pill" style="margin-bottom:8px;">👥 ${escapeHtml(r.players)}</span>
        <p>${escapeHtml(r.goal)}</p>
      </div>
      <ol class="rule-steps">
        ${r.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
      </ol>
      <div class="rule-warning">${escapeHtml(r.tips)}</div>
      <button type="button" class="btn btn-accent btn-block" id="btn-rule-open-guide" style="margin-top:12px;">🎙️ 改看可愛圖卡＋中文人聲解說</button>
    `;
    $('btn-rule-open-guide')?.addEventListener('click', () => {
      $('modal-rules').classList.add('hidden');
      openGameGuide(tabId, true);
    });
  };

  renderRuleBody(activeTab);
  tabBar.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundFX.click();
      tabBar.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
      renderRuleBody(btn.dataset.ruleTab);
    });
  });

  $('modal-rules').classList.remove('hidden');
}

/* ============================================================================
 * 誰是臥底狀態（單機傳閱 + 多人開房 + 嚴格限 3 次詞窮靈感提示）
 * ============================================================================ */
const ucLocalSetup = {
  playerCount: 6,
  undercoverCount: 1,
  blankCount: 0,
  selectedCategories: ['taiwan', 'entertainment', 'classroom', 'life', 'party'],
  hasHumanHost: false, // false = 電腦主持（主揪一起玩）, true = 真人主持（裁判謎底卡）
  timerSeconds: 60,
  peekMode: 'tap',
  blankCanGuess: true,
  revealOnEliminate: true,
  savedNames: loadSavedNames()
};
let ucHostQuickRevealed = false;

const ucRoomSetup = {
  playerCount: 6,
  undercoverCount: 1,
  blankCount: 0,
  selectedCategories: ['taiwan', 'entertainment', 'classroom', 'life', 'party']
};

let activeLocalGame = null;
let localPlayMode = 'vote'; // vote | peek | pk
let pkMarkedIds = new Set();
let localTimer = { id: null, remaining: 60, running: false };
let dealViewedCurrent = false;

let activeUcRoom = null; // { roomInfo, roundNum, seatNumber: null | 'host' | 1..N, notes: {}, hostEliminated: Set, hostMasked: true, hintsUsed: 0, hintHistory: [] }
let roomTimer = { id: null, remaining: 60, running: false };

function loadSavedNames() {
  try {
    const raw = localStorage.getItem(NAMES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function persistSavedNames(names) {
  try { localStorage.setItem(NAMES_KEY, JSON.stringify(names.slice(0, 16))); } catch {}
}

function stopUcTimers() {
  if (localTimer.id) { clearInterval(localTimer.id); localTimer.id = null; }
  localTimer.running = false;
  if (roomTimer.id) { clearInterval(roomTimer.id); roomTimer.id = null; }
  roomTimer.running = false;
  $('local-timer-bar')?.classList.remove('urgent');
}

function formatClock(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function renderUcSetupUI() {
  const cfg = validateRoleConfig(ucLocalSetup.playerCount, ucLocalSetup.undercoverCount, ucLocalSetup.blankCount);
  ucLocalSetup.playerCount = cfg.playerCount;
  ucLocalSetup.undercoverCount = cfg.undercoverCount;
  ucLocalSetup.blankCount = cfg.blankCount;

  $('local-player-count').textContent = String(cfg.playerCount);
  $('launch-player-badge').textContent = String(cfg.playerCount);
  $('local-civ-count').textContent = String(cfg.civilianCount);
  $('local-und-count').textContent = String(cfg.undercoverCount);
  $('local-blk-count').textContent = String(cfg.blankCount);
  $('local-und-val').textContent = String(cfg.undercoverCount);
  $('local-blk-val').textContent = String(cfg.blankCount);

  $('local-quick-counts').querySelectorAll('.qcount-btn').forEach((b) => {
    b.classList.toggle('active', Number(b.dataset.count) === cfg.playerCount);
  });

  // 暱稱欄
  const namesGrid = $('local-names-grid');
  namesGrid.innerHTML = Array.from({ length: cfg.playerCount }, (_, i) => {
    const v = ucLocalSetup.savedNames[i] || '';
    return `<div class="name-input-wrap"><span>#${i + 1}</span><input type="text" value="${escapeHtml(v)}" placeholder="${i + 1} 號玩家" data-ucname="${i}" maxlength="12" /></div>`;
  }).join('');
  namesGrid.querySelectorAll('input').forEach((inp) => {
    inp.addEventListener('input', () => {
      ucLocalSetup.savedNames[Number(inp.dataset.ucname)] = inp.value;
      persistSavedNames(ucLocalSetup.savedNames);
    });
  });

  // 題庫卡片（含自訂題庫）
  const customPairs = loadCustomPairs();
  $('home-custom-count').textContent = customPairs.length ? `已存 ${customPairs.length} 組自訂題庫` : '新增專屬梗題與課堂詞彙';

  const catList = [...BUILTIN_CATEGORIES];
  if (customPairs.length) {
    catList.push({ id: 'custom', name: '自訂題庫', emoji: '✨', description: '你自己儲存的專屬詞組', pairs: customPairs });
  }
  const catGrid = $('local-category-grid');
  catGrid.innerHTML = catList
    .map((c) => {
      const sel = ucLocalSetup.selectedCategories.includes(c.id);
      return `
      <button type="button" class="cat-card ${sel ? 'selected' : ''}" data-lcat="${c.id}">
        <span class="cat-emoji">${c.emoji}</span>
        <div class="cat-info"><strong>${c.name}（${c.pairs.length}）</strong><small>${c.description}</small></div>
        <span class="cat-check">✓</span>
      </button>`;
    })
    .join('');
  catGrid.querySelectorAll('[data-lcat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundFX.click();
      const id = btn.dataset.lcat;
      if (ucLocalSetup.selectedCategories.includes(id)) {
        if (ucLocalSetup.selectedCategories.length === 1) {
          showToast('至少要選 1 個題庫分類喔！');
          return;
        }
        ucLocalSetup.selectedCategories = ucLocalSetup.selectedCategories.filter((x) => x !== id);
      } else {
        ucLocalSetup.selectedCategories.push(id);
      }
      renderUcSetupUI();
    });
  });

  const totalPool = getPairsByCategoryIds(ucLocalSetup.selectedCategories).length;
  const unused = getUnusedCount(ucLocalSetup.selectedCategories);
  $('local-pool-stats').textContent = `已選題庫：共 ${totalPool} 題（未玩過 ${unused} 題）`;
}

function renderUcRoomSetupUI() {
  const cfg = validateRoleConfig(ucRoomSetup.playerCount, ucRoomSetup.undercoverCount, ucRoomSetup.blankCount);
  ucRoomSetup.playerCount = cfg.playerCount;
  ucRoomSetup.undercoverCount = cfg.undercoverCount;
  ucRoomSetup.blankCount = cfg.blankCount;

  $('room-player-count').textContent = String(cfg.playerCount);
  $('room-civ-count').textContent = String(cfg.civilianCount);
  $('room-und-count').textContent = String(cfg.undercoverCount);
  $('room-blk-count').textContent = String(cfg.blankCount);
  $('room-und-val').textContent = String(cfg.undercoverCount);
  $('room-blk-val').textContent = String(cfg.blankCount);
  $('room-quick-counts').querySelectorAll('.qcount-btn').forEach((b) => {
    b.classList.toggle('active', Number(b.dataset.count) === cfg.playerCount);
  });

  const rGrid = $('room-category-grid');
  rGrid.innerHTML = BUILTIN_CATEGORIES.map((c) => {
    const sel = ucRoomSetup.selectedCategories.includes(c.id);
    return `
      <button type="button" class="cat-card ${sel ? 'selected' : ''}" data-rcat="${c.id}">
        <span class="cat-emoji">${c.emoji}</span>
        <div class="cat-info"><strong>${c.name}（${c.pairs.length}）</strong><small>${c.description}</small></div>
        <span class="cat-check">✓</span>
      </button>`;
  }).join('');
  rGrid.querySelectorAll('[data-rcat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundFX.click();
      const id = btn.dataset.rcat;
      if (ucRoomSetup.selectedCategories.includes(id)) {
        if (ucRoomSetup.selectedCategories.length === 1) {
          showToast('至少要選 1 個題庫分類喔！');
          return;
        }
        ucRoomSetup.selectedCategories = ucRoomSetup.selectedCategories.filter((x) => x !== id);
      } else {
        ucRoomSetup.selectedCategories.push(id);
      }
      renderUcRoomSetupUI();
    });
  });
}

function startLocalUndercoverGame() {
  const names = Array.from({ length: ucLocalSetup.playerCount }, (_, i) => ucLocalSetup.savedNames[i] || `${i + 1} 號玩家`);
  try {
    activeLocalGame = createLocalGame({
      playerNames: names,
      undercoverCount: ucLocalSetup.undercoverCount,
      blankCount: ucLocalSetup.blankCount,
      selectedCategoryIds: ucLocalSetup.selectedCategories,
      timerSeconds: ucLocalSetup.timerSeconds,
      blankCanGuess: ucLocalSetup.blankCanGuess,
      revealOnEliminate: ucLocalSetup.revealOnEliminate
    });
  } catch (err) {
    showToast(err.message);
    return;
  }
  localPlayMode = 'vote';
  pkMarkedIds.clear();
  dealViewedCurrent = false;
  ucHostQuickRevealed = false;
  switchView('view-uc-deal');
  renderDealCard();
}

function renderDealCard() {
  const g = activeLocalGame;
  const idx = g.currentDealIndex;
  const p = g.players[idx];
  dealViewedCurrent = false;

  $('deal-category-badge').textContent = `${g.categoryEmoji} ${g.categoryName}`;
  $('deal-step-text').textContent = `發牌進度 ${idx + 1} / ${g.players.length}`;
  $('deal-progress-fill').style.width = `${((idx + 1) / g.players.length) * 100}%`;
  $('deal-player-name').textContent = p.name;

  const card = $('local-secret-card');
  card.classList.remove('flipped');
  const back = $('local-card-back');
  back.classList.toggle('is-blank', p.role === 'blank');

  $('deal-card-prompt').textContent = ucLocalSetup.peekMode === 'hold' ? '按住不放偷看你的詞彙' : '點擊翻開你的詞彙';
  $('deal-hide-hint').textContent = ucLocalSetup.peekMode === 'hold' ? '放開手指立刻自動蓋牌' : '再點一次卡片即可蓋牌';

  if (p.role === 'blank') {
    $('deal-word-label').textContent = '神秘隱藏角色';
    $('deal-secret-word').textContent = '🃏 你是白板！';
    $('deal-word-tip').textContent = '你沒有題目詞！靠聽力裝懂混入其中，詞窮時一樣有 3 次保命提示喔！';
  } else {
    $('deal-word-label').textContent = '你的專屬機密詞彙';
    $('deal-secret-word').textContent = p.word;
    $('deal-word-tip').textContent = '輪流用一句話形容製造反差笑點，千萬別唸出字面！';
  }

  const nextBtn = $('btn-deal-next');
  nextBtn.disabled = true;
  nextBtn.textContent = '請先翻開查看詞彙';
}

function markDealViewed() {
  if (!dealViewedCurrent) {
    dealViewedCurrent = true;
    const isLast = activeLocalGame.currentDealIndex >= activeLocalGame.players.length - 1;
    const nextBtn = $('btn-deal-next');
    nextBtn.disabled = false;
    nextBtn.textContent = isLast ? '🎤 發牌完成，進入討論！' : '🙈 我記住了，蓋牌交給下一位 →';
  }
}

function renderLocalPlayBoard() {
  const g = activeLocalGame;
  const alive = g.players.filter((p) => p.alive);
  const aliveUnd = alive.filter((p) => p.role === 'undercover').length;
  const aliveBlk = alive.filter((p) => p.role === 'blank').length;

  $('play-round-badge').textContent = `第 ${g.round} 回合`;
  $('play-alive-badge').textContent = `存活 ${alive.length} / ${g.players.length} 人`;
  const threats = [];
  if (aliveUnd) threats.push(`${aliveUnd} 臥底`);
  if (aliveBlk) threats.push(`${aliveBlk} 白板`);
  $('play-threat-badge').textContent = `潛伏：${threats.join('・') || '0'}`;

  const starter = g.players[g.starterIndex] || alive[0];
  const dir = g.direction === 'clockwise' ? '順時針' : '逆時針';
  $('play-starter-text').textContent = `🎤 ${starter.name} 先說（${dir}）`;

  // 計時器顯示
  const timerBar = $('local-timer-bar');
  if (g.timerSeconds > 0) {
    timerBar.classList.remove('hidden');
    if (!localTimer.running) {
      localTimer.remaining = g.timerSeconds;
      $('local-timer-clock').textContent = formatClock(localTimer.remaining);
      $('btn-timer-toggle').textContent = '開始計時';
    }
  } else {
    timerBar.classList.add('hidden');
  }

  // 僅在「真人主持模式」顯示裁判快覽卡；電腦主持模式則隱藏防止主揪看到劇透
  const hostCard = $('uc-host-quick-card');
  if (hostCard) {
    hostCard.classList.toggle('hidden', !ucLocalSetup.hasHumanHost);
    if (ucLocalSetup.hasHumanHost) {
      const bodyEl = $('uc-host-quick-body');
      bodyEl.innerHTML = ucHostQuickRevealed
        ? `🙂 平民詞：<strong>${escapeHtml(g.civilianWord)}</strong> ｜ 🕶️ 臥底詞：<strong>${escapeHtml(g.undercoverWord)}</strong><br/><small>${g.players.map((p) => `${p.name}(${p.role === 'undercover' ? '臥底' : p.role === 'blank' ? '白板' : '平民'})`).join('、')}</small>`
        : '🔒 已隱藏謎底（真人主持人點右上角偷看，別讓玩家瞥到！）';
    }
  }

  // 模式說明
  $('tab-vote-mode').classList.toggle('active', localPlayMode === 'vote');
  $('tab-peek-mode').classList.toggle('active', localPlayMode === 'peek');
  $('tab-pk-mode').classList.toggle('active', localPlayMode === 'pk');
  $('pk-banner').classList.toggle('hidden', localPlayMode !== 'pk');

  if (localPlayMode === 'vote') {
    $('play-instruction').textContent = '輪流用一句話形容製造反差笑點！討論結束點擊「得票最高」玩家將其淘汰。';
  } else if (localPlayMode === 'peek') {
    $('play-instruction').textContent = '忘記詞彙了？點自己頭像單獨私密確認（防誤點需再次確認）。';
  } else {
    $('play-instruction').textContent = '點選平票玩家標記 PK 候選人，PK 完再切回「投票淘汰」送出局！';
  }

  const board = $('local-players-board');
  board.innerHTML = g.players
    .map((p) => {
      const remHints = MAX_PLAYER_HINTS - p.hintsUsed;
      let statusHtml = `<span class="player-tile-status">💡 提示 ${remHints}/3</span>`;
      if (!p.alive) {
        if (g.revealOnEliminate) {
          const rMap = {
            civilian: { t: '🙂 平民出局', cls: 'is-civ' },
            undercover: { t: '🕶️ 臥底出局', cls: 'is-und' },
            blank: { t: '🃏 白板出局', cls: 'is-blk' }
          };
          statusHtml = `<span class="player-tile-status ${rMap[p.role].cls}">${rMap[p.role].t}</span>`;
        } else {
          statusHtml = `<span class="player-tile-status">❌ 第${p.eliminatedRound}輪出局</span>`;
        }
      }
      const pkCls = pkMarkedIds.has(p.id) ? 'pk-marked' : '';
      return `
      <button type="button" class="player-tile ${p.alive ? '' : 'eliminated'} ${pkCls}" data-pid="${p.id}" ${p.alive ? '' : 'disabled'}>
        <div class="player-avatar">${p.id}</div>
        <div class="player-tile-name">${escapeHtml(p.name)}</div>
        ${statusHtml}
      </button>`;
    })
    .join('');

  board.querySelectorAll('.player-tile:not(:disabled)').forEach((btn) => {
    btn.addEventListener('click', () => handleLocalPlayerTileClick(Number(btn.dataset.pid)));
  });
}

// 誰是臥底單機：開啟「💡 詞窮靈感提示（每人嚴格限用 3 次）」選擇視窗
function openLocalHintPickerModal() {
  const g = activeLocalGame;
  const alive = g.players.filter((p) => p.alive);
  const html = `
    <p class="modal-sub">請選擇哪一位玩家詞窮需要靈感！<strong>每人整局嚴格限用 3 次</strong>，請將手機拿近自己再點開喔！</p>
    <div class="result-roster">
      ${alive
        .map((p) => {
          const rem = MAX_PLAYER_HINTS - p.hintsUsed;
          return `
          <div class="roster-row">
            <div class="roster-left">
              <span class="roster-num">${p.id}</span>
              <div><strong>${escapeHtml(p.name)}</strong><div><small style="color:var(--text-muted)">剩餘次數：${'●'.repeat(rem)}${'○'.repeat(p.hintsUsed)} (${rem}/3)</small></div></div>
            </div>
            <button type="button" class="btn btn-sm ${rem > 0 ? 'btn-accent' : 'btn-outline'}" data-hint-pid="${p.id}" ${rem > 0 ? '' : 'disabled'}>
              ${rem > 0 ? '💡 領取提示' : '已用完'}
            </button>
          </div>`;
        })
        .join('')}
    </div>
  `;
  openActionModal('💡 詞窮救星提示（每人限 3 次）', html);
  $('action-modal-body').querySelectorAll('[data-hint-pid]').forEach((b) => {
    b.addEventListener('click', () => {
      const pid = Number(b.dataset.hintPid);
      const p = g.players.find((x) => x.id === pid);
      const res = consumePlayerHint(g, pid);
      if (!res.ok) {
        soundFX.no();
        showToast(`${p.name} 本局 3 次詞窮提示已經全部用完囉！`);
        return;
      }
      soundFX.hint();
      renderLocalPlayBoard();
      openActionModal(
        `💡 ${p.name} 的專屬反差形容靈感`,
        `
        <div class="action-center">
          <span class="badge-pill">本局剩餘提示：${res.remaining} / ${MAX_PLAYER_HINTS} 次</span>
          <div class="hint-bubble" style="text-align:left; margin-top:12px;">
            <strong>${escapeHtml(res.hint.title)}</strong>
            <div style="margin-top:6px;">${escapeHtml(res.hint.text)}</div>
            <small>${escapeHtml(res.hint.sample)}</small>
          </div>
          <button type="button" class="btn btn-primary btn-block" id="btn-hint-done" style="margin-top:14px;">😎 有靈感了！立刻關閉防偷看</button>
        </div>`
      );
      $('btn-hint-done').addEventListener('click', () => { soundFX.click(); closeActionModal(); });
    });
  });
}

function handleLocalPlayerTileClick(pid) {
  const g = activeLocalGame;
  const p = g.players.find((x) => x.id === pid);
  if (!p || !p.alive) return;

  if (localPlayMode === 'pk') {
    soundFX.click();
    if (pkMarkedIds.has(pid)) pkMarkedIds.delete(pid);
    else pkMarkedIds.add(pid);
    renderLocalPlayBoard();
    return;
  }

  if (localPlayMode === 'peek') {
    soundFX.click();
    openActionModal(
      `👀 確認身分：${p.name}`,
      `
      <div class="action-center">
        <p>請確認目前是 <strong>${escapeHtml(p.name)}</strong> 本人拿著手機，再點擊下方補看詞彙！</p>
        <button type="button" class="btn btn-primary btn-block" id="btn-confirm-peek">🔓 顯示我的詞彙</button>
      </div>`
    );
    $('btn-confirm-peek').addEventListener('click', () => {
      soundFX.flip();
      $('action-modal-body').innerHTML = `
        <div class="action-center">
          <div class="action-big-word">${p.role === 'blank' ? '🃏 你是白板' : escapeHtml(p.word)}</div>
          <button type="button" class="btn btn-primary btn-block" id="btn-close-peek">🙈 看完了立刻關閉</button>
        </div>`;
      $('btn-close-peek').addEventListener('click', () => { soundFX.hideCard(); closeActionModal(); });
    });
    return;
  }

  // 投票淘汰確認
  soundFX.click();
  openActionModal(
    '🗳️ 確認淘汰此玩家？',
    `
    <div class="action-center">
      <div class="action-big-emoji">👉</div>
      <p>確定要將 <strong>${escapeHtml(p.name)}</strong> 投票淘汰出局嗎？</p>
      <div class="action-btn-stack">
        <button type="button" class="btn btn-danger" id="btn-confirm-elim">確定淘汰 ${escapeHtml(p.name)}</button>
        <button type="button" class="btn btn-outline" id="btn-cancel-elim">先等一下</button>
      </div>
    </div>`
  );
  $('btn-cancel-elim').addEventListener('click', closeActionModal);
  $('btn-confirm-elim').addEventListener('click', () => {
    stopUcTimers();
    pkMarkedIds.clear();
    const { target, pendingBlankGuess, result } = eliminatePlayer(g, pid);
    soundFX.eliminate();

    if (pendingBlankGuess) {
      openActionModal(
        '🃏 白板被揪出！最後翻盤機會！',
        `
        <div class="action-center">
          <div class="action-big-emoji">🃏</div>
          <p><strong>${escapeHtml(target.name)}</strong> 竟然是<strong>白板</strong>！現在給你一次機會猜出「平民詞」，猜中就由白板絕地獨贏！</p>
          <input type="text" id="input-blank-guess" class="action-input" placeholder="請輸入你猜的平民詞…" style="margin-top:10px;" />
          <div class="action-btn-stack">
            <button type="button" class="btn btn-primary" id="btn-submit-blank-guess">🎯 送出猜詞判定！</button>
            <button type="button" class="btn btn-ghost" id="btn-skip-blank-guess">放棄猜詞</button>
          </div>
        </div>`
      );
      const finishGuess = (txt) => {
        const out = resolveBlankGuess(g, txt);
        closeActionModal();
        if (out.winner) {
          showLocalResult();
        } else {
          showToast('😅 沒猜中！遊戲繼續下一回合！');
          renderLocalPlayBoard();
        }
      };
      $('btn-submit-blank-guess').addEventListener('click', () => finishGuess($('input-blank-guess').value));
      $('btn-skip-blank-guess').addEventListener('click', () => finishGuess(''));
      return;
    }

    if (result) {
      closeActionModal();
      showLocalResult();
    } else {
      const roleMap = { civilian: '🙂 無辜平民', undercover: '🕶️ 臥底抓到啦！', blank: '🃏 神秘白板' };
      const revealTxt = g.revealOnEliminate
        ? `真實身分是：<strong>${roleMap[target.role]}</strong>！`
        : '身分暫時保密，直到遊戲結束才揭曉！';
      openActionModal(
        `${target.name} 已出局！`,
        `
        <div class="action-center">
          <div class="action-big-emoji">${target.role === 'undercover' && g.revealOnEliminate ? '🎯' : '💨'}</div>
          <p>${revealTxt}</p>
          <p style="color:var(--text-muted);font-size:0.86rem;">遊戲尚未結束，準備進入第 ${g.round} 回合！</p>
          <button type="button" class="btn btn-primary btn-block" id="btn-next-round-go">進入下一回合 ▶</button>
        </div>`
      );
      $('btn-next-round-go').addEventListener('click', () => {
        soundFX.click();
        closeActionModal();
        renderLocalPlayBoard();
      });
    }
  });
}

function showLocalResult() {
  stopUcTimers();
  soundFX.win();
  triggerConfetti(100);
  const g = activeLocalGame;
  switchView('view-uc-result');

  const hero = $('result-hero-card');
  hero.className = 'result-hero';
  if (g.winner === 'civilian') {
    $('result-trophy').textContent = '🏆';
    $('result-title').textContent = '平民陣營大獲全勝！';
  } else if (g.winner === 'undercover') {
    hero.classList.add('win-undercover');
    $('result-trophy').textContent = '🕶️';
    $('result-title').textContent = '臥底完美潛伏獲勝！';
  } else if (g.winner === 'blank') {
    hero.classList.add('win-blank');
    $('result-trophy').textContent = '🃏';
    $('result-title').textContent = '白板逆天翻盤獨贏！';
  } else {
    $('result-trophy').textContent = '🎭';
    $('result-title').textContent = '本局提前揭曉覆盤！';
  }
  $('result-reason').textContent = g.winReason || '揭曉所有人的真實詞彙與身分！';
  $('result-civ-word').textContent = g.civilianWord;
  $('result-und-word').textContent = g.undercoverWord;
  $('result-category-pill').textContent = `${g.categoryEmoji} ${g.categoryName}`;

  $('result-roster').innerHTML = g.players
    .map((p) => {
      const tagMap = {
        civilian: { t: '🙂 平民', c: 'tag-civ' },
        undercover: { t: '🕶️ 臥底', c: 'tag-und' },
        blank: { t: '🃏 白板', c: 'tag-blk' }
      };
      return `
      <div class="roster-row">
        <div class="roster-left">
          <span class="roster-num">${p.id}</span>
          <div><strong>${escapeHtml(p.name)}</strong><div><small style="color:var(--text-muted)">詞彙：${p.role === 'blank' ? '（無詞白板）' : escapeHtml(p.word)}・${p.alive ? '存活到最後' : `第${p.eliminatedRound}輪出局`}</small></div></div>
        </div>
        <span class="roster-role-tag ${tagMap[p.role].c}">${tagMap[p.role].t}</span>
      </div>`;
    })
    .join('');
}

/* ============================================================================
 * 誰是臥底：多人同步房間流程（含每支手機獨立 3 次詞窮提示！）
 * ============================================================================ */
function enterUcRoom(roomInfo, roundNum = 1) {
  activeUcRoom = {
    roomInfo,
    roundNum: Math.max(1, roundNum),
    seatNumber: null,
    notes: {},
    hostEliminated: new Set(),
    hostMasked: true,
    hintsUsed: 0,
    hintHistory: []
  };
  switchView('view-uc-room-play');
  renderUcRoomPlay();
}

function renderUcRoomPlay() {
  if (!activeUcRoom) return;
  const { roomInfo, roundNum, seatNumber } = activeUcRoom;
  const synced = computeSyncedRound(roomInfo, roundNum);
  const fullCode = `UC-${roomInfo.code}`;

  $('active-room-code').textContent = fullCode;
  $('active-room-summary').textContent = `${roomInfo.playerCount}人｜${roomInfo.civilianCount}平民・${roomInfo.undercoverCount}臥底${roomInfo.blankCount ? `・${roomInfo.blankCount}白板` : ''}`;
  $('active-room-round-label').textContent = `第 ${roundNum} 局`;
  $('active-room-cat-label').textContent = `${synced.categoryEmoji} ${synced.categoryName}`;

  const seatPicker = $('room-seat-picker');
  const playerStage = $('room-player-stage');
  const hostStage = $('room-host-stage');

  if (seatNumber === null) {
    seatPicker.classList.remove('hidden');
    playerStage.classList.add('hidden');
    hostStage.classList.add('hidden');

    const grid = $('room-seat-grid');
    grid.innerHTML = Array.from({ length: roomInfo.playerCount }, (_, i) => `<button type="button" class="seat-pick-btn" data-ucseat="${i + 1}">${i + 1} 號</button>`).join('');
    grid.querySelectorAll('[data-ucseat]').forEach((b) => {
      b.addEventListener('click', () => {
        soundFX.click();
        activeUcRoom.seatNumber = Number(b.dataset.ucseat);
        renderUcRoomPlay();
      });
    });
    return;
  }

  seatPicker.classList.add('hidden');

  if (seatNumber === 'host') {
    playerStage.classList.add('hidden');
    hostStage.classList.remove('hidden');
    $('host-starter-mini').textContent = `首發：${synced.starterSeat} 號（${synced.direction}）`;
    $('host-civ-word').textContent = activeUcRoom.hostMasked ? '••••' : synced.civilianWord;
    $('host-und-word').textContent = activeUcRoom.hostMasked ? '••••' : synced.undercoverWord;

    const hostPlayers = synced.seats.map((s) => ({
      id: s.seatNumber,
      role: s.role,
      alive: !activeUcRoom.hostEliminated.has(s.seatNumber)
    }));
    const winner = evaluateGameWinner(hostPlayers);
    const winBanner = $('host-winner-banner');
    if (winner) {
      winBanner.textContent = `🏆 勝負已分：${winner.reason}`;
      winBanner.classList.remove('hidden');
    } else {
      winBanner.classList.add('hidden');
    }

    const roster = $('host-seats-roster');
    roster.innerHTML = synced.seats
      .map((s) => {
        const isOut = activeUcRoom.hostEliminated.has(s.seatNumber);
        const tag = s.role === 'undercover' ? { t: '🕶️ 臥底', c: 'tag-und' } : s.role === 'blank' ? { t: '🃏 白板', c: 'tag-blk' } : { t: '🙂 平民', c: 'tag-civ' };
        return `
        <div class="roster-row host-clickable ${isOut ? 'is-out' : ''}" data-hseat="${s.seatNumber}">
          <div class="roster-left"><span class="roster-num">${s.seatNumber}</span><strong>${s.seatNumber} 號玩家</strong><small>${isOut ? '已出局' : '存活'}</small></div>
          <span class="roster-role-tag ${activeUcRoom.hostMasked ? '' : tag.c}">${activeUcRoom.hostMasked ? '🔒 已遮罩' : `${tag.t} (${s.word || '無詞'})`}</span>
        </div>`;
      })
      .join('');
    roster.querySelectorAll('[data-hseat]').forEach((row) => {
      row.addEventListener('click', () => {
        const sn = Number(row.dataset.hseat);
        if (activeUcRoom.hostEliminated.has(sn)) { activeUcRoom.hostEliminated.delete(sn); soundFX.click(); }
        else { activeUcRoom.hostEliminated.add(sn); soundFX.eliminate(); }
        renderUcRoomPlay();
      });
    });
    return;
  }

  // 一般玩家視角（含個人專屬 3 次詞窮靈感提示！）
  hostStage.classList.add('hidden');
  playerStage.classList.remove('hidden');
  const mySeat = synced.seats[seatNumber - 1];

  $('my-seat-badge').textContent = `你是 ${seatNumber} 號玩家`;
  $('room-starter-mini').textContent = `首發：${synced.starterSeat} 號（${synced.direction}）`;
  $('room-card-stamp').textContent = `SEAT #${seatNumber}・R${roundNum}`;
  $('room-secret-card').classList.remove('flipped');
  const back = $('room-card-back');
  back.classList.toggle('is-blank', mySeat.role === 'blank');

  if (mySeat.role === 'blank') {
    $('room-word-label').textContent = '神秘隱藏角色';
    $('room-secret-word').textContent = '🃏 你是白板！';
    $('room-word-tip').textContent = '沒有題目詞！靠聽大家形容混過去，詞窮可用下方 3 次保命提示！';
  } else {
    $('room-word-label').textContent = '本局專屬機密詞彙';
    $('room-secret-word').textContent = mySeat.word;
    $('room-word-tip').textContent = '輪流用一句話形容製造反差笑點！看完再點一次蓋牌。';
  }

  // 渲染本局剩餘 3 次詞窮靈感提示
  const rem = MAX_PLAYER_HINTS - activeUcRoom.hintsUsed;
  $('room-hint-badge').textContent = `剩餘 ${rem} / ${MAX_PLAYER_HINTS} 次`;
  const hBtn = $('btn-room-use-hint');
  hBtn.disabled = rem <= 0;
  hBtn.textContent = rem > 0 ? `💡 我詞窮了！給我一個反差形容靈感（剩 ${rem} 次）` : '🚫 本局 3 次詞窮提示已用完（下一局自動重置）';
  $('room-hint-list').innerHTML = activeUcRoom.hintHistory
    .map((h) => `<div class="hint-bubble"><strong>${escapeHtml(h.title)}</strong><div>${escapeHtml(h.text)}</div><small>${escapeHtml(h.sample)}</small></div>`)
    .join('');

  // 個人推理筆記網格
  const noteGrid = $('room-note-grid');
  noteGrid.innerHTML = Array.from({ length: roomInfo.playerCount }, (_, i) => {
    const sn = i + 1;
    const st = activeUcRoom.notes[sn] || 0; // 0=alive, 1=suspect, 2=out
    const cls = st === 1 ? 'suspect' : st === 2 ? 'out' : '';
    const icon = st === 1 ? '❓ ' : st === 2 ? '❌ ' : '';
    return `<button type="button" class="note-seat-btn ${cls}" data-nseat="${sn}">${icon}${sn}號</button>`;
  }).join('');
  noteGrid.querySelectorAll('[data-nseat]').forEach((b) => {
    b.addEventListener('click', () => {
      soundFX.click();
      const sn = Number(b.dataset.nseat);
      activeUcRoom.notes[sn] = ((activeUcRoom.notes[sn] || 0) + 1) % 3;
      renderUcRoomPlay();
    });
  });
}

/* ============================================================================
 * 自訂誰是臥底題庫管理
 * ============================================================================ */
function renderCustomWordsModal() {
  const pairs = loadCustomPairs();
  $('custom-list-title').textContent = `已儲存的自訂詞組（${pairs.length}）`;
  const list = $('custom-words-list');
  if (!pairs.length) {
    list.innerHTML = '<small style="color:var(--text-muted)">尚未新增自訂詞組，快在上方輸入你們的專屬梗吧！</small>';
    return;
  }
  list.innerHTML = pairs
    .map(
      (p, i) => `
      <div class="custom-word-item">
        <span><strong>${escapeHtml(p[0])}</strong> <span class="vs-pill">VS</span> <strong>${escapeHtml(p[1])}</strong></span>
        <button type="button" class="text-btn danger-text" data-del-pair="${i}">刪除</button>
      </div>`
    )
    .join('');
  list.querySelectorAll('[data-del-pair]').forEach((b) => {
    b.addEventListener('click', () => {
      soundFX.click();
      const next = loadCustomPairs();
      next.splice(Number(b.dataset.delPair), 1);
      saveCustomPairs(next);
      renderCustomWordsModal();
      renderUcSetupUI();
    });
  });
}

/* ============================================================================
 * 視圖導覽 & 25 款遊戲總入口初始化
 * ============================================================================ */
let extraGamesController = null;
let wanpaiAController = null;
let wanpaiBController = null;
let punGameController = null;
let chorusGameController = null;
let partyToolbox = null;
let activeHomeCategory = 'all';

function switchView(viewId) {
  stopUcTimers();
  extraGamesController?.stopAllActivities();
  wanpaiAController?.stopAllActivities();
  wanpaiBController?.stopAllActivities();
  chorusGameController?.stopAllActivities();
  document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === viewId));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function enterGameById(gameId, { skipGuide = false } = {}) {
  const meta = PARTY_GAMES.find((g) => g.id === gameId);
  if (!meta) return;
  switchView(meta.viewId);
  extraGamesController?.onEnterGame?.(gameId);
  if (!skipGuide) {
    openGameGuide(gameId, false);
  }
}

function handleUniversalRoomJoin(rawCode, roundParam = 1) {
  const decoded = decodePartyRoom(rawCode);
  if (!decoded) {
    soundFX.no();
    showToast('找不到此房間代碼，請再確認一次字母與數字喔！');
    return false;
  }
  soundFX.win();
  if (decoded.gameId === 'uc') {
    enterUcRoom(decoded.uc, roundParam);
    showToast(`已進入誰是臥底房間 ${decoded.code}！請選你的座號`);
  } else {
    enterGameById(decoded.gameId, { skipGuide: true });
    if (decoded.gameId === 'pun') {
      punGameController?.joinPartyRoom(decoded, roundParam);
    } else if (decoded.gameId === 'chorus') {
      chorusGameController?.joinPartyRoom(decoded, roundParam);
    } else if (wanpaiAController?.handlesGame(decoded.gameId)) {
      wanpaiAController.joinPartyRoom(decoded, roundParam);
    } else if (wanpaiBController?.handlesGame(decoded.gameId)) {
      wanpaiBController.joinPartyRoom(decoded, roundParam);
    } else {
      extraGamesController?.joinPartyRoom(decoded, roundParam);
    }
    const meta = PARTY_GAMES.find((g) => g.id === decoded.gameId);
    showToast(`已加入 ${meta.emoji} ${meta.title} 房間 ${decoded.code}！`);
  }
  return true;
}

function renderHomeLauncher() {
  const catBar = $('home-category-bar');
  if (catBar) {
    catBar.innerHTML = PARTY_CATEGORIES.map(
      (c) => `<button type="button" class="cat-filter-pill ${c.id === activeHomeCategory ? 'active' : ''}" data-hcat="${c.id}">${c.label}</button>`
    ).join('');
    catBar.querySelectorAll('[data-hcat]').forEach((b) => {
      b.addEventListener('click', () => {
        soundFX.click();
        activeHomeCategory = b.dataset.hcat;
        renderHomeLauncher();
      });
    });
  }

  const list =
    activeHomeCategory === 'all'
      ? PARTY_GAMES
      : PARTY_GAMES.filter((g) => g.category === activeHomeCategory);

  const grid = $('games-launcher-grid');
  grid.innerHTML = list
    .map(
      (g) => `
    <button type="button" class="game-entry-card" data-enter-game="${g.id}">
      <div class="ge-top">
        <div class="ge-emoji">${g.emoji}</div>
        <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;justify-content:flex-end;">
          ${g.isNew ? '<span class="ge-new-pill">NEW</span>' : ''}
          <span class="ge-players">👥 ${g.playersHint}</span>
        </div>
      </div>
      <h3 class="ge-title">${g.title}</h3>
      <div class="ge-badge">${g.badge}</div>
      <p class="ge-desc">${g.summary}</p>
      <span class="ge-cta"><span>進入遊戲（含圖卡解說）</span><span>→</span></span>
    </button>`
    )
    .join('');

  grid.querySelectorAll('[data-enter-game]').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundFX.unlock();
      soundFX.click();
      enterGameById(btn.dataset.enterGame);
    });
  });
}

function updateAudioButtonsUI() {
  const bgmBtn = $('btn-toggle-bgm');
  const sfxBtn = $('btn-toggle-sfx');
  const bgmActive = soundFX.bgmOn || soundFX.bgmAutoWanted;
  bgmBtn.classList.toggle('bgm-active', bgmActive);
  $('bgm-icon').textContent = bgmActive ? '🎵' : '🔇';
  $('bgm-label').textContent = bgmActive ? '配樂開' : '配樂關';
  $('sfx-icon').textContent = soundFX.sfxOn ? '🔊' : '🔕';
  sfxBtn.classList.toggle('bgm-active', soundFX.sfxOn);
}

function setupIosInstallBanner() {
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const dismissed = localStorage.getItem(IOS_BANNER_DISMISSED_KEY) === '1';
  if (!isStandalone && !dismissed) {
    $('ios-install-banner').classList.remove('hidden');
  }
  $('btn-banner-guide').addEventListener('click', () => { soundFX.click(); openRulesModal('ios'); });
  $('btn-banner-dismiss').addEventListener('click', () => {
    soundFX.click();
    $('ios-install-banner').classList.add('hidden');
    try { localStorage.setItem(IOS_BANNER_DISMISSED_KEY, '1'); } catch {}
  });
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    const hadController = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
      reg.update().catch(() => {});
    }).catch(() => {});
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController && !reloaded) {
        reloaded = true;
        window.location.reload();
      }
    });
  }
}

/* ============================================================================
 * 應用程式啟動入口
 * ============================================================================ */
function initApp() {
  // 載入儲存的風格主題與 AI 圖片卡片風格（預設：可愛派對桌遊 + 可愛插畫）
  applyTheme(localStorage.getItem(THEME_KEY) || 'party');
  applyArtStyle(localStorage.getItem(ART_STYLE_KEY) || 'cute');
  renderHomeLauncher();
  renderUcSetupUI();
  renderUcRoomSetupUI();
  updateAudioButtonsUI();
  setupIosInstallBanner();
  registerServiceWorker();

  // 首次使用者點擊解鎖 iOS 音訊並喚醒派對背景配樂
  const unlockOnce = () => {
    soundFX.unlock();
    updateAudioButtonsUI();
    window.removeEventListener('pointerdown', unlockOnce);
  };
  window.addEventListener('pointerdown', unlockOnce, { passive: true });

  // 啟動全部遊戲控制器與派對萬用工具箱（共 26 款遊戲！）
  const sharedHostApi = {
    showToast,
    openQrModal,
    openActionModal,
    closeActionModal,
    triggerConfetti
  };
  extraGamesController = initExtraGames(sharedHostApi);
  wanpaiAController = initWanpaiGamesA(sharedHostApi);
  wanpaiBController = initWanpaiGamesB(sharedHostApi);
  punGameController = initPunGame(sharedHostApi);
  chorusGameController = initChorusGame(sharedHostApi);
  partyToolbox = initPartyToolbox({ showToast, triggerConfetti });

  // 頂部導覽與快捷按鈕
  $('btn-go-home').addEventListener('click', () => { soundFX.click(); switchView('view-home'); });
  $('btn-open-toolbox')?.addEventListener('click', () => { soundFX.click(); partyToolbox.open('wheel'); });
  $('btn-home-toolbox')?.addEventListener('click', () => { soundFX.click(); partyToolbox.open('wheel'); });
  $('btn-toggle-bgm').addEventListener('click', () => {
    const on = soundFX.toggleBgm();
    updateAudioButtonsUI();
    showToast(on ? '🎵 派對背景配樂已開啟！' : '🔇 已關閉背景配樂');
  });
  $('btn-toggle-sfx').addEventListener('click', () => {
    const on = soundFX.toggleSfx();
    updateAudioButtonsUI();
    showToast(on ? '🔊 遊戲與倒數音效已開啟！' : '🔕 已靜音所有音效');
  });
  $('btn-open-themes').addEventListener('click', () => { soundFX.click(); $('modal-themes').classList.remove('hidden'); });
  $('btn-home-themes').addEventListener('click', () => { soundFX.click(); $('modal-themes').classList.remove('hidden'); });
  $('btn-open-rules').addEventListener('click', () => { soundFX.click(); openRulesModal('uc'); });
  $('btn-home-rules').addEventListener('click', () => { soundFX.click(); openRulesModal('uc'); });
  $('btn-home-pwa').addEventListener('click', () => { soundFX.click(); openRulesModal('ios'); });
  $('btn-home-custom').addEventListener('click', () => { soundFX.click(); renderCustomWordsModal(); $('modal-custom').classList.remove('hidden'); });
  $('btn-setup-custom-words').addEventListener('click', () => { soundFX.click(); renderCustomWordsModal(); $('modal-custom').classList.remove('hidden'); });

  // AI 圖片卡片風格切換（可愛插畫 / 酷炫動畫 / 爆笑搞笑）
  $('art-style-switcher').querySelectorAll('.art-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundFX.click();
      applyArtStyle(btn.dataset.art);
      showToast(`已切換圖片卡片風格：${ART_STYLES[btn.dataset.art].name}`);
    });
  });

  // 4 套視覺風格主題選擇
  $('theme-cards-grid').querySelectorAll('.theme-option').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundFX.click();
      applyTheme(btn.dataset.themePick);
      showToast(`已套用視覺風格：${THEMES[btn.dataset.themePick].name}`);
    });
  });

  // 首頁通用進房表單
  $('form-home-join').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = $('input-home-room').value.trim();
    if (!val) { showToast('請先輸入主持人提供的房間代碼！'); return; }
    if (handleUniversalRoomJoin(val)) $('input-home-room').value = '';
  });

  // 全域 [data-go], [data-guide], [data-rule], [data-close-modal] 代理綁定
  document.querySelectorAll('[data-go]').forEach((btn) => {
    btn.addEventListener('click', () => { soundFX.click(); switchView(btn.dataset.go); });
  });
  document.querySelectorAll('[data-guide]').forEach((btn) => {
    btn.addEventListener('click', () => { soundFX.click(); openGameGuide(btn.dataset.guide, true); });
  });
  document.querySelectorAll('[data-rule]').forEach((btn) => {
    btn.addEventListener('click', () => { soundFX.click(); openRulesModal(btn.dataset.rule); });
  });
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => { soundFX.click(); $(btn.dataset.closeModal).classList.add('hidden'); });
  });
  $('btn-action-close').addEventListener('click', () => { soundFX.click(); closeActionModal(); });

  // 圖卡解說控制
  $('btn-guide-skip-top').addEventListener('click', () => { soundFX.click(); closeGuideModal(); });
  $('btn-guide-prev').addEventListener('click', () => {
    if (guideState.cardIdx <= 0) return;
    soundFX.click();
    guideState.autoPlaying = false;
    voiceNarrator.stop();
    guideState.cardIdx -= 1;
    renderGuideCard();
  });
  $('btn-guide-next').addEventListener('click', () => {
    const g = GAME_GUIDES[guideState.gameId];
    soundFX.click();
    if (guideState.cardIdx < g.cards.length - 1) {
      guideState.autoPlaying = false;
      voiceNarrator.stop();
      guideState.cardIdx += 1;
      renderGuideCard();
    } else {
      closeGuideModal();
    }
  });
  $('btn-guide-speak').addEventListener('click', playGuideVoiceFromCurrent);
  $('chk-guide-auto-skip').addEventListener('change', (e) => {
    setGuideSkipped(guideState.gameId, e.target.checked);
  });

  // QR 彈窗按鈕
  $('btn-qr-copy').addEventListener('click', () => copyOrShareLink(currentQrShare.url, currentQrShare.code, currentQrShare.label, false));
  $('btn-qr-share').addEventListener('click', () => copyOrShareLink(currentQrShare.url, currentQrShare.code, currentQrShare.label, true));

  // 自訂誰是臥底詞庫事件
  $('form-add-custom').addEventListener('submit', (e) => {
    e.preventDefault();
    const a = $('input-word-a').value.trim();
    const b = $('input-word-b').value.trim();
    if (!a || !b || a === b) { showToast('請輸入兩個不相同的詞彙喔！'); return; }
    const pairs = loadCustomPairs();
    pairs.unshift([a, b]);
    saveCustomPairs(pairs);
    $('input-word-a').value = '';
    $('input-word-b').value = '';
    soundFX.win();
    renderCustomWordsModal();
    renderUcSetupUI();
    showToast(`已新增自訂詞組：${a} vs ${b}`);
  });
  $('btn-bulk-import').addEventListener('click', () => {
    const lines = $('textarea-bulk-words').value.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const pairs = loadCustomPairs();
    let added = 0;
    for (const line of lines) {
      const parts = line.split(/[,，、\s\/]+/).filter(Boolean);
      if (parts.length >= 2 && parts[0] !== parts[1]) {
        pairs.unshift([parts[0], parts[1]]);
        added++;
      }
    }
    saveCustomPairs(pairs);
    $('textarea-bulk-words').value = '';
    renderCustomWordsModal();
    renderUcSetupUI();
    showToast(added ? `成功批次匯入 ${added} 組詞彙！` : '格式提示：每行輸入兩個詞，用逗號或空白分隔');
  });
  $('btn-clear-custom').addEventListener('click', () => {
    saveCustomPairs([]);
    renderCustomWordsModal();
    renderUcSetupUI();
    showToast('已清空自訂題庫');
  });

  /* === 誰是臥底頁面互動綁定 === */
  $('uc-mode-switch').querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundFX.click();
      const isLocal = btn.dataset.ucMode === 'local';
      $('uc-mode-switch').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
      $('uc-local-pane').classList.toggle('hidden', !isLocal);
      $('uc-room-pane').classList.toggle('hidden', isLocal);
    });
  });

  // 單機人數＆角色調整
  const setLocalPlayers = (n) => {
    const clamped = Math.min(16, Math.max(3, n));
    ucLocalSetup.playerCount = clamped;
    const rec = getRecommendedRoles(clamped);
    ucLocalSetup.undercoverCount = rec.undercover;
    ucLocalSetup.blankCount = rec.blank;
    renderUcSetupUI();
  };
  $('btn-local-players-minus').addEventListener('click', () => { soundFX.click(); setLocalPlayers(ucLocalSetup.playerCount - 1); });
  $('btn-local-players-plus').addEventListener('click', () => { soundFX.click(); setLocalPlayers(ucLocalSetup.playerCount + 1); });
  $('local-quick-counts').querySelectorAll('.qcount-btn').forEach((b) => {
    b.addEventListener('click', () => { soundFX.click(); setLocalPlayers(Number(b.dataset.count)); });
  });
  $('btn-local-recommend').addEventListener('click', () => { soundFX.click(); setLocalPlayers(ucLocalSetup.playerCount); showToast('已套用黃金平衡比例！'); });
  $('btn-local-und-minus').addEventListener('click', () => { soundFX.click(); ucLocalSetup.undercoverCount -= 1; renderUcSetupUI(); });
  $('btn-local-und-plus').addEventListener('click', () => { soundFX.click(); ucLocalSetup.undercoverCount += 1; renderUcSetupUI(); });
  $('btn-local-blk-minus').addEventListener('click', () => { soundFX.click(); ucLocalSetup.blankCount -= 1; renderUcSetupUI(); });
  $('btn-local-blk-plus').addEventListener('click', () => { soundFX.click(); ucLocalSetup.blankCount += 1; renderUcSetupUI(); });
  $('btn-reset-names').addEventListener('click', () => { soundFX.click(); ucLocalSetup.savedNames = []; persistSavedNames([]); renderUcSetupUI(); });
  $('btn-reset-used-words').addEventListener('click', () => { soundFX.click(); resetUsedPairs(); renderUcSetupUI(); showToast('已重置出題紀錄！'); });

  $('local-host-options')?.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundFX.click();
      ucLocalSetup.hasHumanHost = btn.dataset.uchost === '1';
      $('local-host-options').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
      showToast(ucLocalSetup.hasHumanHost ? '👑 真人主持模式：討論頁會提供主持人謎底卡！' : '🤖 電腦主持模式：主揪也能下場一起玩！');
    });
  });

  $('btn-uc-host-peek')?.addEventListener('click', () => {
    soundFX.flip();
    ucHostQuickRevealed = !ucHostQuickRevealed;
    renderLocalPlayBoard();
  });

  $('local-timer-options').querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundFX.click();
      ucLocalSetup.timerSeconds = Number(btn.dataset.sec);
      $('local-timer-options').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });
  $('local-peek-options').querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundFX.click();
      ucLocalSetup.peekMode = btn.dataset.peek;
      $('local-peek-options').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });
  $('chk-blank-guess').addEventListener('change', (e) => { ucLocalSetup.blankCanGuess = e.target.checked; });
  $('chk-reveal-elim').addEventListener('change', (e) => { ucLocalSetup.revealOnEliminate = e.target.checked; });
  $('btn-launch-local').addEventListener('click', () => { soundFX.flip(); startLocalUndercoverGame(); });

  // 誰是臥底發牌 3D 翻卡（支援點擊翻開 or 按住顯示防偷看）
  const localCard = $('local-secret-card');
  localCard.addEventListener('click', () => {
    if (ucLocalSetup.peekMode === 'hold') return;
    const isFlipped = localCard.classList.toggle('flipped');
    if (isFlipped) { soundFX.flip(); markDealViewed(); }
    else soundFX.hideCard();
  });
  const startHold = (e) => {
    if (ucLocalSetup.peekMode !== 'hold') return;
    e.preventDefault();
    localCard.classList.add('flipped');
    soundFX.flip();
    markDealViewed();
  };
  const endHold = () => {
    if (ucLocalSetup.peekMode !== 'hold') return;
    if (localCard.classList.contains('flipped')) {
      localCard.classList.remove('flipped');
      soundFX.hideCard();
    }
  };
  localCard.addEventListener('pointerdown', startHold);
  window.addEventListener('pointerup', endHold);
  window.addEventListener('pointercancel', endHold);

  $('btn-deal-next').addEventListener('click', () => {
    if (!activeLocalGame || !dealViewedCurrent) return;
    soundFX.hideCard();
    localCard.classList.remove('flipped');
    setTimeout(() => {
      if (activeLocalGame.currentDealIndex + 1 < activeLocalGame.players.length) {
        activeLocalGame.currentDealIndex += 1;
        renderDealCard();
      } else {
        switchView('view-uc-play');
        renderLocalPlayBoard();
      }
    }, 220);
  });

  // 誰是臥底討論＆計時器（含倒數計時緊張配樂！）
  $('btn-reroll-starter').addEventListener('click', () => {
    soundFX.click();
    const aliveIdx = activeLocalGame.players.map((p, i) => (p.alive ? i : -1)).filter((i) => i >= 0);
    if (aliveIdx.length) {
      activeLocalGame.starterIndex = aliveIdx[Math.floor(Math.random() * aliveIdx.length)];
      activeLocalGame.direction = Math.random() < 0.5 ? 'clockwise' : 'counterclockwise';
      renderLocalPlayBoard();
    }
  });

  $('btn-timer-toggle').addEventListener('click', () => {
    soundFX.unlock();
    if (localTimer.running) {
      stopUcTimers();
      $('btn-timer-toggle').textContent = '繼續計時';
    } else {
      if (localTimer.remaining <= 0) localTimer.remaining = activeLocalGame.timerSeconds || 60;
      localTimer.running = true;
      $('btn-timer-toggle').textContent = '暫停';
      soundFX.countdownPulse(localTimer.remaining);
      localTimer.id = setInterval(() => {
        localTimer.remaining -= 1;
        $('local-timer-clock').textContent = formatClock(Math.max(0, localTimer.remaining));
        if (localTimer.remaining <= 0) {
          stopUcTimers();
          soundFX.timeUp();
          $('btn-timer-toggle').textContent = '重新計時';
          showToast('⏱️ 發言時間到！換下一位描述！');
        } else {
          $('local-timer-bar').classList.toggle('urgent', localTimer.remaining <= 5);
          soundFX.countdownPulse(localTimer.remaining);
        }
      }, 1000);
    }
  });

  $('btn-timer-reset').addEventListener('click', () => {
    soundFX.click();
    stopUcTimers();
    localTimer.remaining = activeLocalGame?.timerSeconds || 60;
    $('local-timer-clock').textContent = formatClock(localTimer.remaining);
    $('btn-timer-toggle').textContent = '開始計時';
  });

  $('btn-open-hint-picker').addEventListener('click', () => { soundFX.click(); openLocalHintPickerModal(); });
  $('tab-vote-mode').addEventListener('click', () => { soundFX.click(); localPlayMode = 'vote'; renderLocalPlayBoard(); });
  $('tab-peek-mode').addEventListener('click', () => { soundFX.click(); localPlayMode = 'peek'; renderLocalPlayBoard(); });
  $('tab-pk-mode').addEventListener('click', () => { soundFX.click(); localPlayMode = 'pk'; renderLocalPlayBoard(); });
  $('btn-clear-pk').addEventListener('click', () => { soundFX.click(); pkMarkedIds.clear(); renderLocalPlayBoard(); });

  // 長按 1 秒解鎖上帝視角
  let godTimer = null;
  let godStart = 0;
  const godBtn = $('btn-god-view');
  const godFill = $('god-hold-fill');
  const clearGodHold = () => {
    if (godTimer) { clearInterval(godTimer); godTimer = null; }
    godFill.style.width = '0%';
  };
  godBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    godStart = Date.now();
    godTimer = setInterval(() => {
      const pct = Math.min(100, ((Date.now() - godStart) / 1000) * 100);
      godFill.style.width = `${pct}%`;
      if (pct >= 100) {
        clearGodHold();
        soundFX.hint();
        const g = activeLocalGame;
        openActionModal(
          '👑 上帝視角（僅限裁判偷看）',
          `<div class="words-reveal-grid"><div class="word-reveal-box civ-box"><span class="wr-label">平民詞</span><strong class="wr-word">${escapeHtml(g.civilianWord)}</strong></div><div class="word-reveal-box und-box"><span class="wr-label">臥底詞</span><strong class="wr-word">${escapeHtml(g.undercoverWord)}</strong></div></div>
          <div class="result-roster">${g.players.map((p) => `<div class="roster-row"><span>${p.id}. ${escapeHtml(p.name)}</span><strong>${p.role === 'undercover' ? '🕶️ 臥底' : p.role === 'blank' ? '🃏 白板' : '🙂 平民'}</strong></div>`).join('')}</div>`
        );
      }
    }, 40);
  });
  godBtn.addEventListener('pointerup', clearGodHold);
  godBtn.addEventListener('pointerleave', clearGodHold);
  godBtn.addEventListener('pointercancel', clearGodHold);

  $('btn-end-game-early').addEventListener('click', () => { soundFX.click(); showLocalResult(); });
  $('btn-play-again').addEventListener('click', () => { soundFX.flip(); startLocalUndercoverGame(); });
  $('btn-result-setup').addEventListener('click', () => { soundFX.click(); switchView('view-uc-setup'); renderUcSetupUI(); });

  /* === 誰是臥底多人開房設定與房內控制 === */
  $('room-hub-tabs').querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundFX.click();
      const tab = btn.dataset.roomTab;
      $('room-hub-tabs').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
      $('room-pane-create').classList.toggle('active', tab === 'create');
      $('room-pane-join').classList.toggle('active', tab === 'join');
    });
  });

  const setRoomPlayers = (n) => {
    const clamped = Math.min(16, Math.max(3, n));
    ucRoomSetup.playerCount = clamped;
    const rec = getRecommendedRoles(clamped);
    ucRoomSetup.undercoverCount = rec.undercover;
    ucRoomSetup.blankCount = rec.blank;
    renderUcRoomSetupUI();
  };
  $('btn-room-players-minus').addEventListener('click', () => { soundFX.click(); setRoomPlayers(ucRoomSetup.playerCount - 1); });
  $('btn-room-players-plus').addEventListener('click', () => { soundFX.click(); setRoomPlayers(ucRoomSetup.playerCount + 1); });
  $('room-quick-counts').querySelectorAll('.qcount-btn').forEach((b) => {
    b.addEventListener('click', () => { soundFX.click(); setRoomPlayers(Number(b.dataset.count)); });
  });
  $('btn-room-recommend').addEventListener('click', () => { soundFX.click(); setRoomPlayers(ucRoomSetup.playerCount); });
  $('btn-room-und-minus').addEventListener('click', () => { soundFX.click(); ucRoomSetup.undercoverCount -= 1; renderUcRoomSetupUI(); });
  $('btn-room-und-plus').addEventListener('click', () => { soundFX.click(); ucRoomSetup.undercoverCount += 1; renderUcRoomSetupUI(); });
  $('btn-room-blk-minus').addEventListener('click', () => { soundFX.click(); ucRoomSetup.blankCount -= 1; renderUcRoomSetupUI(); });
  $('btn-room-blk-plus').addEventListener('click', () => { soundFX.click(); ucRoomSetup.blankCount += 1; renderUcRoomSetupUI(); });

  $('btn-create-room-submit').addEventListener('click', () => {
    soundFX.win();
    const raw6 = encodeRoomCode({
      playerCount: ucRoomSetup.playerCount,
      undercoverCount: ucRoomSetup.undercoverCount,
      blankCount: ucRoomSetup.blankCount,
      categoryMask: getBuiltinCategoryMask(ucRoomSetup.selectedCategories)
    });
    const decoded = decodeRoomCode(raw6);
    enterUcRoom(decoded, 1);
    const fullCode = `UC-${decoded.code}`;
    openQrModal(fullCode, buildPartyShareUrl(fullCode, 1), '🕵️ 誰是臥底多人房間');
  });

  $('input-room-code').addEventListener('input', (e) => {
    const dec = decodePartyRoom(e.target.value);
    const prev = $('join-room-preview');
    const err = $('join-room-error');
    if (dec && dec.gameId === 'uc') {
      prev.textContent = `✅ 找到房間：${dec.uc.playerCount} 人局（${dec.uc.civilianCount} 平民・${dec.uc.undercoverCount} 臥底・${dec.uc.blankCount} 白板）`;
      prev.classList.remove('hidden');
      err.classList.add('hidden');
    } else {
      prev.classList.add('hidden');
    }
  });
  $('btn-join-room-submit').addEventListener('click', () => {
    const ok = handleUniversalRoomJoin($('input-room-code').value);
    if (!ok) $('join-room-error').classList.remove('hidden');
  });

  $('btn-leave-room').addEventListener('click', () => { soundFX.click(); activeUcRoom = null; switchView('view-home'); });
  $('btn-show-room-qr').addEventListener('click', () => {
    if (!activeUcRoom) return;
    soundFX.click();
    const fullCode = `UC-${activeUcRoom.roomInfo.code}`;
    openQrModal(fullCode, buildPartyShareUrl(fullCode, activeUcRoom.roundNum), '🕵️ 誰是臥底多人房間');
  });
  $('btn-copy-room-code').addEventListener('click', () => {
    if (!activeUcRoom) return;
    const fullCode = `UC-${activeUcRoom.roomInfo.code}`;
    navigator.clipboard?.writeText(fullCode).then(() => showToast(`已複製房號：${fullCode}`)).catch(() => showToast(fullCode));
  });
  $('btn-share-room-link').addEventListener('click', () => {
    if (!activeUcRoom) return;
    const fullCode = `UC-${activeUcRoom.roomInfo.code}`;
    copyOrShareLink(buildPartyShareUrl(fullCode, activeUcRoom.roundNum), fullCode, '誰是臥底', true);
  });

  const changeUcRoomRound = (delta) => {
    if (!activeUcRoom) return;
    const next = Math.max(1, activeUcRoom.roundNum + delta);
    if (next === activeUcRoom.roundNum) return;
    soundFX.flip();
    activeUcRoom.roundNum = next;
    activeUcRoom.notes = {};
    activeUcRoom.hostEliminated.clear();
    activeUcRoom.hostMasked = true;
    activeUcRoom.hintsUsed = 0;
    activeUcRoom.hintHistory = [];
    renderUcRoomPlay();
    showToast(`已同步切換到第 ${next} 局（3 次提示已重置）！`);
  };
  $('btn-room-prev-round').addEventListener('click', () => changeUcRoomRound(-1));
  $('btn-room-next-round').addEventListener('click', () => changeUcRoomRound(1));
  $('btn-pick-host-seat').addEventListener('click', () => { soundFX.click(); activeUcRoom.seatNumber = 'host'; renderUcRoomPlay(); });
  $('btn-change-seat').addEventListener('click', () => { soundFX.click(); activeUcRoom.seatNumber = null; renderUcRoomPlay(); });
  $('btn-host-change-seat').addEventListener('click', () => { soundFX.click(); activeUcRoom.seatNumber = null; renderUcRoomPlay(); });
  $('btn-toggle-host-mask').addEventListener('click', () => { soundFX.click(); activeUcRoom.hostMasked = !activeUcRoom.hostMasked; renderUcRoomPlay(); });
  $('btn-reset-room-notes').addEventListener('click', () => { soundFX.click(); activeUcRoom.notes = {}; renderUcRoomPlay(); });

  $('room-secret-card').addEventListener('click', () => {
    const flipped = $('room-secret-card').classList.toggle('flipped');
    if (flipped) soundFX.flip();
    else soundFX.hideCard();
  });

  // 多人房間個人 3 次詞窮靈感提示
  $('btn-room-use-hint').addEventListener('click', () => {
    if (!activeUcRoom || typeof activeUcRoom.seatNumber !== 'number') return;
    if (activeUcRoom.hintsUsed >= MAX_PLAYER_HINTS) {
      soundFX.no();
      showToast('本局 3 次詞窮提示已經全部用完囉！');
      return;
    }
    const synced = computeSyncedRound(activeUcRoom.roomInfo, activeUcRoom.roundNum);
    const mySeat = synced.seats[activeUcRoom.seatNumber - 1];
    const hint = getDescribeHint({
      role: mySeat.role,
      word: mySeat.word,
      categoryName: synced.categoryName,
      attemptIndex: activeUcRoom.hintsUsed
    });
    activeUcRoom.hintsUsed += 1;
    activeUcRoom.hintHistory.push(hint);
    soundFX.hint();
    renderUcRoomPlay();
  });

  $('btn-room-timer-toggle').addEventListener('click', () => {
    soundFX.unlock();
    if (roomTimer.running) {
      clearInterval(roomTimer.id);
      roomTimer.id = null;
      roomTimer.running = false;
      $('btn-room-timer-toggle').textContent = '繼續';
    } else {
      if (roomTimer.remaining <= 0) roomTimer.remaining = 60;
      roomTimer.running = true;
      $('btn-room-timer-toggle').textContent = '暫停';
      soundFX.countdownPulse(roomTimer.remaining);
      roomTimer.id = setInterval(() => {
        roomTimer.remaining -= 1;
        $('room-timer-clock').textContent = formatClock(Math.max(0, roomTimer.remaining));
        if (roomTimer.remaining <= 0) {
          clearInterval(roomTimer.id);
          roomTimer.id = null;
          roomTimer.running = false;
          soundFX.timeUp();
          $('btn-room-timer-toggle').textContent = '重來';
          showToast('⏱️ 發言時間到！');
        } else {
          soundFX.countdownPulse(roomTimer.remaining);
        }
      }, 1000);
    }
  });
  $('btn-room-timer-reset').addEventListener('click', () => {
    soundFX.click();
    clearInterval(roomTimer.id);
    roomTimer.id = null;
    roomTimer.running = false;
    roomTimer.remaining = 60;
    $('room-timer-clock').textContent = '01:00';
    $('btn-room-timer-toggle').textContent = '開始計時';
  });

  $('btn-room-reveal-answer').addEventListener('click', () => {
    if (!activeUcRoom) return;
    soundFX.click();
    const synced = computeSyncedRound(activeUcRoom.roomInfo, activeUcRoom.roundNum);
    openActionModal(
      `🎭 第 ${activeUcRoom.roundNum} 局答案揭曉`,
      `
      <div class="words-reveal-grid">
        <div class="word-reveal-box civ-box"><span class="wr-label">🙂 平民詞</span><strong class="wr-word">${escapeHtml(synced.civilianWord)}</strong></div>
        <div class="word-reveal-box und-box"><span class="wr-label">🕶️ 臥底詞</span><strong class="wr-word">${escapeHtml(synced.undercoverWord)}</strong></div>
      </div>
      <div class="result-roster">
        ${synced.seats.map((s) => `<div class="roster-row"><span>${s.seatNumber} 號玩家</span><strong>${s.role === 'undercover' ? '🕶️ 臥底' : s.role === 'blank' ? '🃏 白板' : '🙂 平民'}</strong></div>`).join('')}
      </div>`
    );
  });

  // 自動檢查網址是否帶 ?room=...（掃描 QR Code 或點 LINE 分享連結一秒直達！）
  const params = new URLSearchParams(window.location.search);
  const roomParam = params.get('room');
  const roundParam = Math.max(1, parseInt(params.get('r') || '1', 10) || 1);
  if (roomParam) {
    handleUniversalRoomJoin(roomParam, roundParam);
  }
}

document.addEventListener('DOMContentLoaded', initApp);
