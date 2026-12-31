/**
 * 派對遊戲盒 v4.0 — 第 25 款遊戲：🤪 諧音梗挑戰（xyg.lol 靈感台灣繁中強化版）
 * - 5 大分類（詞語 10 / 成語 10 / 實物 8 / 生活用品 6 / 職業 6）共 40 關精美雙格漫畫 SVG
 * - 5 欄關卡地圖（黃色目前關卡 / 綠色 ✓ 已破關 / 粉紅 × 已跳過可雪恥 / 鎖定進度自動存檔）
 * - 空白字數方格 ＋ Wordle 綠/橘/紅繁體中文逐字回饋（最多顯示最近 3 筆推理紀錄）
 * - 查看首字提示、跳過此關、過關自動推進＋彩帶慶祝
 * - ✨ 自創雙圖諧音梗關卡（支援選粉彩底色、輸入 Emoji 或直接上傳手機相簿 2 張照片！）
 * - 零伺服器離線可用 ＋ QR Code 房號同步
 */

import { soundFX } from './sound.js';
import { PARTY_GAMES, encodePartyRoom, buildPartyShareUrl } from './room-sync.js';

const PUN_PROGRESS_KEY = 'partybox_pun_progress_v1';
const PUN_CUSTOM_KEY = 'partybox_pun_custom_v1';

export const PUN_CATEGORIES = [
  { id: 'words', name: '詞語', emoji: '📝', desc: '看圖猜詞語', color: '#dbeafe', border: '#60a5fa' },
  { id: 'idioms', name: '成語', emoji: '📚', desc: '看圖猜成語', color: '#fef3c7', border: '#f59e0b' },
  { id: 'objects', name: '實物', emoji: '🎁', desc: '看圖猜實物', color: '#dcfce7', border: '#22c55e' },
  { id: 'household', name: '生活用品', emoji: '🏠', desc: '看圖猜生活用品', color: '#fce7f3', border: '#ec4899' },
  { id: 'jobs', name: '職業', emoji: '👨‍💼', desc: '看圖猜職業', color: '#ede9fe', border: '#8b5cf6' }
];

const PUN_LEVELS = {
  words: [
    { topLabel: '這是馬', topEmojis: '🐴', bottomLabel: '這是 ____？', bottomEmojis: '🐴🤗🐴', bottomSub: '（兩匹馬緊緊抱在一起）', answer: '寶馬', explain: '兩匹馬「抱」在一起＝抱馬 → 諧音「寶馬」！', bg: '#e0f2fe' },
    { topLabel: '這是烏龜', topEmojis: '🐢', bottomLabel: '這是 ____？', bottomEmojis: '🐢🎨🖼️', bottomSub: '（烏龜認真拿畫筆作畫）', answer: '規劃', explain: '烏龜在「畫」畫＝龜畫 → 諧音「規劃」！', bg: '#dcfce7' },
    { topLabel: '這是辣椒', topEmojis: '🌶️', bottomLabel: '這是 ____？', bottomEmojis: '😎🌶️👔', bottomSub: '（戴墨鏡穿西裝超帥的椒）', answer: '摔跤', explain: '超級「帥」的辣「椒」＝帥椒 → 諧音「摔跤」！', bg: '#fee2e2' },
    { topLabel: '這是桃子', topEmojis: '🍑', bottomLabel: '這是 ____？', bottomEmojis: '🍑💨🏃', bottomSub: '（桃子拼命拔腿狂奔）', answer: '逃跑', explain: '「桃」子正在「跑」＝桃跑 → 諧音「逃跑」！', bg: '#fce7f3' },
    { topLabel: '這是魚', topEmojis: '🐟', bottomLabel: '這是 ____？', bottomEmojis: '🐟⚡🏎️', bottomSub: '（游得超級無敵快的魚）', answer: '愉快', explain: '這條「魚」超級「快」＝魚快 → 諧音「愉快」！', bg: '#e0f2fe' },
    { topLabel: '這是青蛙', topEmojis: '🐸', bottomLabel: '這是 ____？', bottomEmojis: '🐸⛏️💎', bottomSub: '（青蛙揮鎬頭挖礦石）', answer: '挖礦', explain: '青「蛙」在敲「礦」＝蛙礦 → 諧音「挖礦」！', bg: '#dcfce7' },
    { topLabel: '這是獅子', topEmojis: '🦁', bottomLabel: '這是 ____？', bottomEmojis: '🦁🕰️❓', bottomSub: '（獅子與時鐘一起消失）', answer: '失蹤', explain: '「獅」子＋時「鐘」＝獅鐘 → 諧音「失蹤」！', bg: '#fef3c7' },
    { topLabel: '這是蜜蜂', topEmojis: '🐝', bottomLabel: '這是 ____？', bottomEmojis: '🐝🔥🔥', bottomSub: '（蜜蜂燃起熊熊火焰）', answer: '烽火', explain: '蜜「蜂」＋大「火」＝蜂火 → 諧音「烽火」！', bg: '#ffedd5' },
    { topLabel: '這是大象', topEmojis: '🐘', bottomLabel: '這是 ____？', bottomEmojis: '🗑️🐘👋', bottomSub: '（被丟棄揮手說掰掰的大象）', answer: '氣象', explain: '被丟「棄」的大「象」＝棄象 → 諧音「氣象」！', bg: '#e0f2fe' },
    { topLabel: '這是小雞', topEmojis: '🐥', bottomLabel: '這是 ____？', bottomEmojis: '🐥🥶❄️', bottomSub: '（冷到發抖結冰的小雞）', answer: '冷氣', explain: '很「冷」的「雞」＝冷雞 → 諧音「冷氣」！', bg: '#e0f2fe' }
  ],
  idioms: [
    { topLabel: '這是黃鱔', topEmojis: '〰️🐍', bottomLabel: '這是 ____？', bottomEmojis: '🐍🤗🐍', bottomSub: '（兩條黃鱔互相深情擁抱）', answer: '善有善報', explain: '黃「鱔」有「鱔」抱 → 諧音「善有善報」！', bg: '#fef3c7' },
    { topLabel: '這是小強', topEmojis: '🪳', bottomLabel: '這是 ____？', bottomEmojis: '🪳🤝🪳', bottomSub: '（兩隻小強熱情緊握雙手）', answer: '強強聯手', explain: '小「強」跟小「強」聯「手」＝「強強聯手」！', bg: '#ffedd5' },
    { topLabel: '這是綿羊', topEmojis: '🐑', bottomLabel: '這是 ____？', bottomEmojis: '🐑🤨💨', bottomSub: '（羊挑高眉毛用力吐大氣）', answer: '揚眉吐氣', explain: '「羊」挑「眉」「吐氣」＝羊眉吐氣 → 諧音「揚眉吐氣」！', bg: '#dcfce7' },
    { topLabel: '這是鴨子與梨子', topEmojis: '🦆🍐', bottomLabel: '這是 ____？', bottomEmojis: '🦆🍐🏔️', bottomSub: '（鴨子扛梨爬超大一座山）', answer: '壓力山大', explain: '「鴨」「梨」比「山」還「大」＝「壓力山大」！', bg: '#e0f2fe' },
    { topLabel: '這是花枝（魷魚）', topEmojis: '🦑', bottomLabel: '這是 ____？', bottomEmojis: '🦑👋🚕', bottomSub: '（花枝站路邊熱情招手展現自我）', answer: '花枝招展', explain: '「花枝」在路邊「招」手「展」現＝「花枝招展」！', bg: '#fce7f3' },
    { topLabel: '這是螃蟹', topEmojis: '🦀', bottomLabel: '這是 ____？', bottomEmojis: '🚫🦀👊', bottomSub: '（沒有螃蟹可以讓你出拳打）', answer: '無懈可擊', explain: '「無」「蟹」可打「擊」＝無蟹可擊 → 諧音「無懈可擊」！', bg: '#fee2e2' },
    { topLabel: '這是草莓', topEmojis: '🍓', bottomLabel: '這是 ____？', bottomEmojis: '🔟🍓✨', bottomSub: '（整整十顆完美無缺的草莓）', answer: '十全十美', explain: '「十」顆完「全」的「十」「莓」＝十全十莓 → 諧音「十全十美」！', bg: '#fce7f3' },
    { topLabel: '這是橘子', topEmojis: '🍊', bottomLabel: '這是 ____？', bottomEmojis: '🍊🙌🏳️', bottomSub: '（橘子高舉雙手揮白旗）', answer: '舉手投降', explain: '「橘」子舉「手」「投降」＝橘手投降 → 諧音「舉手投降」！', bg: '#ffedd5' },
    { topLabel: '這是馬與柳橙', topEmojis: '🐴🍊', bottomLabel: '這是 ____？', bottomEmojis: '🐴🏁🍊🏆', bottomSub: '（馬跑進柳橙堆奪冠立大功）', answer: '馬到成功', explain: '「馬」跑「到」「橙」堆立「功」＝馬到橙功 → 諧音「馬到成功」！', bg: '#fef3c7' },
    { topLabel: '這是蘋果', topEmojis: '🍎', bottomLabel: '這是 ____？', bottomEmojis: '🍎🧘‍♂️😌', bottomSub: '（蘋果靜坐冥想內心超平靜）', answer: '平心靜氣', explain: '「蘋」果「心靜氣」和＝蘋心靜氣 → 諧音「平心靜氣」！', bg: '#fee2e2' }
  ],
  objects: [
    { topLabel: '這是糖果', topEmojis: '🍬', bottomLabel: '這是 ____？', bottomEmojis: '🍬🐺', bottomSub: '（糖果跟野狼合體變昆蟲）', answer: '螳螂', explain: '「糖」＋「狼」＝糖狼 → 諧音「螳螂」！', bg: '#dcfce7' },
    { topLabel: '這是馬', topEmojis: '🐴', bottomLabel: '這是 ____？', bottomEmojis: '🐴🪣', bottomSub: '（馬泡在一個大水桶裡面）', answer: '馬桶', explain: '「馬」＋水「桶」＝「馬桶」！', bg: '#e0f2fe' },
    { topLabel: '這是小鹿', topEmojis: '🦌', bottomLabel: '這是 ____？', bottomEmojis: '🦌💡', bottomSub: '（小鹿頭上亮起大燈泡）', answer: '路燈', explain: '「鹿」＋電「燈」＝鹿燈 → 諧音「路燈」！', bg: '#fef3c7' },
    { topLabel: '這是綿羊', topEmojis: '🐑', bottomLabel: '這是 ____？', bottomEmojis: '🐑🧅🌿', bottomSub: '（羊抱著一大把蔥讓人流淚）', answer: '洋蔥', explain: '「羊」＋「蔥」＝羊蔥 → 諧音「洋蔥」！', bg: '#ede9fe' },
    { topLabel: '這是大象', topEmojis: '🐘', bottomLabel: '這是 ____？', bottomEmojis: '🐘📱📸', bottomSub: '（大象舉著手機咔嚓拍照）', answer: '相機', explain: '「象」＋手「機」＝象機 → 諧音「相機」！', bg: '#e0f2fe' },
    { topLabel: '這是蜜蜂', topEmojis: '🐝', bottomLabel: '這是 ____？', bottomEmojis: '🐝🌀💨', bottomSub: '（蜜蜂拿著扇子狂吹涼風）', answer: '風扇', explain: '蜜「蜂」＋「扇」子＝蜂扇 → 諧音「風扇」！', bg: '#fef3c7' },
    { topLabel: '這是小魚', topEmojis: '🐟', bottomLabel: '這是 ____？', bottomEmojis: '🐟☂️🌧️', bottomSub: '（小魚撐起大傘走在雨中）', answer: '雨傘', explain: '「魚」＋「傘」＝魚傘 → 諧音「雨傘」！', bg: '#e0f2fe' },
    { topLabel: '這是白兔', topEmojis: '🐰', bottomLabel: '這是 ____？', bottomEmojis: '🐰🍞🧈', bottomSub: '（兔子化身香噴噴早餐司機）', answer: '吐司', explain: '白「兔」＋「司」＝兔司 → 諧音「吐司」！', bg: '#ffedd5' }
  ],
  household: [
    { topLabel: '這是青蛙', topEmojis: '🐸', bottomLabel: '這是 ____？', bottomEmojis: '🐸🦶🧦', bottomSub: '（套在腳丫子上保暖的小蛙）', answer: '襪子', explain: '青「蛙」子＝蛙子 → 諧音「襪子」！', bg: '#dcfce7' },
    { topLabel: '這是鴨子', topEmojis: '🦆', bottomLabel: '這是 ____？', bottomEmojis: '🦆🪥✨', bottomSub: '（每天早上擠在牙刷上的鴨）', answer: '牙膏', explain: '「鴨」＋藥「膏」＝鴨膏 → 諧音「牙膏」！', bg: '#e0f2fe' },
    { topLabel: '這是貓咪', topEmojis: '🐱', bottomLabel: '這是 ____？', bottomEmojis: '🐱🧣🚿', bottomSub: '（洗完臉掛在脖子上擦汗的貓）', answer: '毛巾', explain: '「貓」＋圍「巾」＝貓巾 → 諧音「毛巾」！', bg: '#fce7f3' },
    { topLabel: '這是大象', topEmojis: '🐘', bottomLabel: '這是 ____？', bottomEmojis: '🐘✏️💨', bottomSub: '（專門幫忙擦掉鉛筆錯字的象）', answer: '橡皮擦', explain: '大「象」皮「擦」＝象皮擦 → 諧音「橡皮擦」！', bg: '#fef3c7' },
    { topLabel: '這是綿被子', topEmojis: '🛏️', bottomLabel: '這是 ____？', bottomEmojis: '🛏️💧🍵', bottomSub: '（用來裝滿茶水喝的被子）', answer: '杯子', explain: '「被子」裝水喝 → 諧音「杯子」！', bg: '#e0f2fe' },
    { topLabel: '這是鯨魚', topEmojis: '🐳', bottomLabel: '這是 ____？', bottomEmojis: '🐳🪞✨', bottomSub: '（掛在牆上照出你帥臉的鯨魚）', answer: '鏡子', explain: '「鯨」魚照出樣「子」＝鯨子 → 諧音「鏡子」！', bg: '#ede9fe' }
  ],
  jobs: [
    { topLabel: '這是老鼠', topEmojis: '🐭', bottomLabel: '這是 ____？', bottomEmojis: '🐭📐📚', bottomSub: '（站在黑板前教書考小考的老鼠）', answer: '老師', explain: '台灣最經典諧音：「老鼠」唸快一點就是「老師」！', bg: '#fef3c7' },
    { topLabel: '這是老虎', topEmojis: '🐯', bottomLabel: '這是 ____？', bottomEmojis: '🐯💉🏥', bottomSub: '（戴白帽溫柔幫你打針的老虎）', answer: '護士', explain: '老「虎」＋「士」＝虎士 → 諧音「護士」！', bg: '#fee2e2' },
    { topLabel: '這是小豬', topEmojis: '🐷', bottomLabel: '這是 ____？', bottomEmojis: '🐷👨‍🍳🍳', bottomSub: '（在餐廳廚房大火爆炒的小豬）', answer: '主廚', explain: '小「豬」進「廚」房＝豬廚 → 諧音「主廚」！', bg: '#ffedd5' },
    { topLabel: '這是衣架', topEmojis: '🧥', bottomLabel: '這是 ____？', bottomEmojis: '🧥🩺💊', bottomSub: '（掛著聽診器幫人看診的衣服）', answer: '醫生', explain: '「衣」＋「生」＝衣生 → 諧音「醫生」！', bg: '#e0f2fe' },
    { topLabel: '這是獅子', topEmojis: '🦁', bottomLabel: '這是 ____？', bottomEmojis: '🦁🚌 steering', bottomSub: '（手握方向盤開公車的獅子）', answer: '司機', explain: '「獅」子開「機」車公車＝獅機 → 諧音「司機」！', bg: '#dcfce7' },
    { topLabel: '這是綠豆', topEmojis: '🫛', bottomLabel: '這是 ____？', bottomEmojis: '🫛⚖️💼', bottomSub: '（穿西裝在法庭帥氣辯護的綠豆）', answer: '律師', explain: '「綠」豆大「師」＝綠師 → 諧音「律師」！', bg: '#ede9fe' }
  ]
};

// 修正最後 2 個 emoji 字串的小細節（司機方向盤改用純 emoji）
PUN_LEVELS.jobs[4].bottomEmojis = '🦁🚌🛞';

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

function loadProgress() {
  try {
    const raw = localStorage.getItem(PUN_PROGRESS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {}; // { [catId]: { solved: [0,1], skipped: [2] } }
}

function saveProgress(prog) {
  try { localStorage.setItem(PUN_PROGRESS_KEY, JSON.stringify(prog)); } catch {}
}

function loadCustomLevels() {
  try {
    const raw = localStorage.getItem(PUN_CUSTOM_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

function saveCustomLevels(list) {
  try { localStorage.setItem(PUN_CUSTOM_KEY, JSON.stringify(list)); } catch {}
}

/**
 * Wordle 風格逐字顏色評分（完整支援繁體中文）
 * 回傳陣列：'correct' (綠) | 'present' (橘) | 'absent' (紅)
 */
export function evaluateWordleTiles(guessStr, answerStr) {
  const gChars = Array.from(guessStr.trim());
  const aChars = Array.from(answerStr.trim());
  const result = new Array(gChars.length).fill('absent');
  const pool = [...aChars];

  // 第一輪：先標記精準命中（綠色）
  for (let i = 0; i < gChars.length; i++) {
    if (gChars[i] === aChars[i]) {
      result[i] = 'correct';
      pool[i] = null;
    }
  }
  // 第二輪：再標記字對但位置錯（橘色）
  for (let i = 0; i < gChars.length; i++) {
    if (result[i] === 'correct') continue;
    const foundAt = pool.indexOf(gChars[i]);
    if (foundAt >= 0) {
      result[i] = 'present';
      pool[foundAt] = null;
    }
  }
  return gChars.map((ch, idx) => ({ ch, status: result[idx] }));
}

function renderTwoPanelComic(level) {
  const bg = level.bg || '#e0f2fe';
  const topVisual = level.topImg
    ? `<img src="${level.topImg}" alt="提示圖片" class="pun-custom-img" />`
    : `<div class="pun-comic-emoji">${escapeHtml(level.topEmojis)}</div>`;
  const bottomVisual = level.bottomImg
    ? `<img src="${level.bottomImg}" alt="問題圖片" class="pun-custom-img" />`
    : `<div class="pun-comic-emoji">${escapeHtml(level.bottomEmojis)}</div>`;

  return `
    <div class="pun-comic-card" style="--pun-bg:${bg};">
      <div class="pun-panel top-panel">
        <div class="pun-speech-tag">${escapeHtml(level.topLabel)}</div>
        ${topVisual}
      </div>
      <div class="pun-divider">▼ 變身諧音考題 ▼</div>
      <div class="pun-panel bottom-panel">
        <div class="pun-speech-tag question-tag">${escapeHtml(level.bottomLabel)}</div>
        ${bottomVisual}
        ${level.bottomSub ? `<small class="pun-panel-sub">${escapeHtml(level.bottomSub)}</small>` : ''}
      </div>
    </div>
  `;
}

export function initPunGame(hostApi) {
  const { showToast, openQrModal, openActionModal, closeActionModal, triggerConfetti } = hostApi;

  const state = {
    screen: 'categories', // categories | grid | play | create
    catId: 'words',
    levelIdx: 0,
    progress: loadProgress(),
    customLevels: loadCustomLevels(),
    // 單關遊戲狀態
    guesses: [], // array of tile rows (最多保留最近 3 次推理紀錄)
    hintRevealed: false,
    solvedNow: false,
    room: null
  };

  function getLevelsForCat(catId) {
    if (catId === 'custom') return state.customLevels;
    return PUN_LEVELS[catId] || PUN_LEVELS.words;
  }

  function getCatProg(catId) {
    if (!state.progress[catId]) state.progress[catId] = { solved: [], skipped: [] };
    return state.progress[catId];
  }

  function getTotalSolved() {
    return Object.values(state.progress).reduce((sum, p) => sum + (p?.solved?.length || 0), 0);
  }

  function getMaxUnlockedIdx(catId) {
    const p = getCatProg(catId);
    const done = [...(p.solved || []), ...(p.skipped || [])];
    if (!done.length) return 0;
    return Math.min(getLevelsForCat(catId).length - 1, Math.max(...done) + 1);
  }

  function renderPunRoomBar() {
    const box = $('pun-room-bar');
    if (!box) return;
    const meta = PARTY_GAMES.find((g) => g.id === 'pun');
    if (!state.room) {
      box.innerHTML = `
        <div class="grb-left"><span>🏆 已破關總計：<strong>${getTotalSolved()} / 40 關</strong></span></div>
        <button type="button" class="btn btn-sm btn-accent" id="btn-pn-cr">📲 開房同步關卡 QR</button>
      `;
      $('btn-pn-cr')?.addEventListener('click', () => {
        soundFX.win();
        const catIndex = Math.max(0, PUN_CATEGORIES.findIndex((c) => c.id === state.catId));
        const seed = Math.floor(Math.random() * 65536);
        const code = encodePartyRoom('pun', { playerCount: 4, modeOpt: catIndex, seed });
        state.room = { code, catIndex, seed, round: state.levelIdx + 1 };
        renderPunRoomBar();
        openQrModal(code, buildPartyShareUrl(code, state.room.round), `${meta.emoji} ${meta.title}`);
      });
    } else {
      box.innerHTML = `
        <div class="grb-left">
          <span class="badge-pill">🌐 房號 <strong class="mono-accent">${state.room.code}</strong></span>
          <span class="badge-pill">第 ${state.levelIdx + 1} 關</span>
        </div>
        <div class="grb-right">
          <button type="button" class="chip-btn accent-chip" id="btn-pn-qr">📲 QR</button>
          <button type="button" class="chip-btn" id="btn-pn-leave">離房</button>
        </div>
      `;
      $('btn-pn-qr')?.addEventListener('click', () => {
        soundFX.click();
        openQrModal(state.room.code, buildPartyShareUrl(state.room.code, state.levelIdx + 1), `${meta.emoji} ${meta.title}`);
      });
      $('btn-pn-leave')?.addEventListener('click', () => {
        soundFX.click();
        state.room = null;
        renderPunRoomBar();
      });
    }
  }

  function startLevel(catId, idx) {
    const levels = getLevelsForCat(catId);
    if (!levels.length) {
      showToast('這個分類還沒有關卡喔！先去建立一關吧！');
      return;
    }
    state.catId = catId;
    state.levelIdx = Math.max(0, Math.min(levels.length - 1, idx));
    state.screen = 'play';
    state.guesses = [];
    state.hintRevealed = false;
    state.solvedNow = false;
    renderPunRoomBar();
    renderPunStage();
  }

  function renderPunStage() {
    const stage = $('stage-pun');
    if (!stage) return;

    if (state.screen === 'categories') {
      const customCnt = state.customLevels.length;
      stage.innerHTML = `
        <div class="panel" style="margin-bottom:14px;">
          <div class="panel-header">
            <h3>🤪 諧音梗挑戰（選擇主題分類開始破關！）</h3>
            <button type="button" class="btn btn-sm btn-accent" id="btn-pun-open-create">✨ 自創諧音關卡</button>
          </div>
          <p class="hint-note" style="margin:0 0 12px;">看雙格漫畫猜台灣爆笑諧音！猜錯立刻給 <strong>🟩綠（對位）／🟧橘（錯位）／🟥紅（無字）</strong> Wordle 色塊提示，1 人闖關或全家搶答都超上癮！</p>

          <div class="pun-cat-grid">
            ${PUN_CATEGORIES.map((c) => {
              const total = PUN_LEVELS[c.id].length;
              const solved = getCatProg(c.id).solved.length;
              return `
                <button type="button" class="pun-cat-card" data-pcat="${c.id}" style="background:${c.color};border-color:${c.border};">
                  <div class="pun-cat-emoji">${c.emoji}</div>
                  <strong>${c.name}</strong>
                  <small>${c.desc}</small>
                  <span class="badge-pill" style="margin-top:6px;">✅ ${solved} / ${total} 關</span>
                </button>`;
            }).join('')}
            <button type="button" class="pun-cat-card" data-pcat="custom" style="background:#f3e8ff;border-color:#c084fc;">
              <div class="pun-cat-emoji">🎨</div>
              <strong>我的自創關卡</strong>
              <small>上傳相簿雙圖考朋友</small>
              <span class="badge-pill" style="margin-top:6px;">✨ 共 ${customCnt} 關</span>
            </button>
          </div>
        </div>
      `;

      stage.querySelectorAll('[data-pcat]').forEach((b) => {
        b.addEventListener('click', () => {
          soundFX.click();
          const cid = b.dataset.pcat;
          if (cid === 'custom' && !state.customLevels.length) {
            state.screen = 'create';
            renderPunStage();
            return;
          }
          state.catId = cid;
          state.screen = 'grid';
          renderPunStage();
        });
      });
      $('btn-pun-open-create')?.addEventListener('click', () => {
        soundFX.click();
        state.screen = 'create';
        renderPunStage();
      });
      return;
    }

    if (state.screen === 'grid') {
      const catMeta = PUN_CATEGORIES.find((c) => c.id === state.catId) || { name: '我的自創關卡', emoji: '🎨' };
      const levels = getLevelsForCat(state.catId);
      const prog = getCatProg(state.catId);
      const maxUnlocked = getMaxUnlockedIdx(state.catId);

      stage.innerHTML = `
        <div class="panel">
          <div class="panel-header">
            <button type="button" class="chip-btn" id="btn-pun-back-cats">← 回分類大廳</button>
            <h3>${catMeta.emoji} ${catMeta.name}（選關卡挑戰）</h3>
            <span class="badge-pill">✅ ${prog.solved.length} / ${levels.length}</span>
          </div>
          <p class="hint-note" style="margin:0 0 12px;">🟨 黃色＝目前挑戰關卡・🟩 綠色 ✓＝已通關・🩷 粉紅 ×＝已跳過（可隨時回來雪恥）</p>
          <div class="pun-level-grid">
            ${levels
              .map((_, i) => {
                const isSolved = prog.solved.includes(i);
                const isSkipped = !isSolved && prog.skipped.includes(i);
                const isCurrent = !isSolved && !isSkipped && i === maxUnlocked;
                const locked = !isSolved && !isSkipped && i > maxUnlocked && state.catId !== 'custom';
                const cls = isSolved ? 'solved' : isSkipped ? 'skipped' : isCurrent ? 'current' : locked ? 'locked' : 'current';
                const mark = isSolved ? '✓' : isSkipped ? '×' : locked ? '🔒' : '▶';
                return `<button type="button" class="pun-level-cell ${cls}" data-plvl="${i}" ${locked ? 'disabled' : ''}>
                  <span>第 ${i + 1} 關</span>
                  <strong>${mark}</strong>
                </button>`;
              })
              .join('')}
          </div>
        </div>
      `;

      $('btn-pun-back-cats')?.addEventListener('click', () => { soundFX.click(); state.screen = 'categories'; renderPunStage(); });
      stage.querySelectorAll('[data-plvl]').forEach((b) => {
        b.addEventListener('click', () => { soundFX.flip(); startLevel(state.catId, Number(b.dataset.plvl)); });
      });
      return;
    }

    if (state.screen === 'create') {
      let topImgData = '';
      let bottomImgData = '';
      let pickedBg = '#e0f2fe';
      const swatches = ['#e0f2fe', '#dcfce7', '#fef3c7', '#fce7f3', '#ede9fe'];

      stage.innerHTML = `
        <div class="panel">
          <div class="panel-header">
            <button type="button" class="chip-btn" id="btn-pun-cr-back">← 返回</button>
            <h3>✨ 自創雙格諧音梗關卡</h3>
          </div>
          <p class="hint-note" style="margin:0 0 12px;">可輸入可愛 Emoji，或直接從手機相簿上傳 2 張圖片（提示圖片＋問題圖片），建立後立刻開玩考朋友！</p>
          <form class="action-form-stack" id="form-pun-create">
            <div>
              <small style="font-weight:800;">🎨 選擇粉彩卡片底色：</small>
              <div class="draw-colors" style="margin-top:6px;">
                ${swatches.map((hex) => `<button type="button" class="color-dot ${hex === pickedBg ? 'active' : ''}" data-pbg="${hex}" style="background:${hex};"></button>`).join('')}
              </div>
            </div>
            <label>① 上格提示文字（例：這是馬）
              <input type="text" class="action-input" id="pc-top-lbl" value="這是" maxlength="16" required />
            </label>
            <label>上格 Emoji（或點下方上傳提示圖片）
              <input type="text" class="action-input" id="pc-top-em" placeholder="例：🐴" maxlength="12" />
            </label>
            <input type="file" id="pc-top-file" accept="image/*" />
            <label>② 下格問題文字（例：這是 ____？）
              <input type="text" class="action-input" id="pc-bot-lbl" value="這是 ____？" maxlength="16" required />
            </label>
            <label>下格 Emoji（或點下方上傳問題圖片）
              <input type="text" class="action-input" id="pc-bot-em" placeholder="例：🐴🤗🐴" maxlength="12" />
            </label>
            <input type="file" id="pc-bot-file" accept="image/*" />
            <label>③ 正確答案（2～6 個中文字）
              <input type="text" class="action-input" id="pc-ans" placeholder="例：寶馬" maxlength="6" required />
            </label>
            <label>④ 爆笑諧音解說
              <input type="text" class="action-input" id="pc-exp" placeholder="例：抱馬就是寶馬啦！" maxlength="60" required />
            </label>
            <button type="submit" class="btn btn-primary btn-lg btn-block">🚀 發布關卡並立刻開玩！</button>
          </form>
        </div>
      `;

      $('btn-pun-cr-back')?.addEventListener('click', () => { soundFX.click(); state.screen = 'categories'; renderPunStage(); });
      stage.querySelectorAll('[data-pbg]').forEach((b) => {
        b.addEventListener('click', () => {
          pickedBg = b.dataset.pbg;
          stage.querySelectorAll('[data-pbg]').forEach((x) => x.classList.toggle('active', x === b));
        });
      });
      const readFile = (inputId, cb) => {
        $(inputId)?.addEventListener('change', (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = () => cb(String(reader.result || ''));
          reader.readAsDataURL(f);
        });
      };
      readFile('pc-top-file', (d) => { topImgData = d; showToast('✅ 已載入提示圖片！'); });
      readFile('pc-bot-file', (d) => { bottomImgData = d; showToast('✅ 已載入問題圖片！'); });

      $('form-pun-create')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const ans = $('pc-ans').value.trim();
        if (Array.from(ans).length < 1 || Array.from(ans).length > 6) {
          showToast('答案請輸入 1～6 個字喔！');
          return;
        }
        const newLvl = {
          topLabel: $('pc-top-lbl').value.trim(),
          topEmojis: $('pc-top-em').value.trim() || '🤔',
          topImg: topImgData,
          bottomLabel: $('pc-bot-lbl').value.trim(),
          bottomEmojis: $('pc-bot-em').value.trim() || '🤣',
          bottomImg: bottomImgData,
          bottomSub: '（玩家自創諧音關卡）',
          answer: ans,
          explain: $('pc-exp').value.trim(),
          bg: pickedBg
        };
        state.customLevels.unshift(newLvl);
        saveCustomLevels(state.customLevels);
        soundFX.win();
        showToast('✨ 自創諧音關卡發布成功！');
        startLevel('custom', 0);
      });
      return;
    }

    // --- 單關遊戲畫面（play） ---
    const catMeta = PUN_CATEGORIES.find((c) => c.id === state.catId) || { name: '我的自創關卡', emoji: '🎨' };
    const levels = getLevelsForCat(state.catId);
    const level = levels[state.levelIdx];
    const ansLen = Array.from(level.answer).length;
    const firstChar = Array.from(level.answer)[0];

    stage.innerHTML = `
      <div class="panel pun-play-panel">
        <div class="music-round-top">
          <button type="button" class="chip-btn" id="btn-pun-to-grid">← 關卡表</button>
          <span class="badge-pill">${catMeta.emoji} ${catMeta.name}・第 ${state.levelIdx + 1} / ${levels.length} 關</span>
          <span class="badge-pill">字數：${ansLen} 字</span>
        </div>

        ${renderTwoPanelComic(level)}

        <!-- 空白字數方格（或破關綠底答案） -->
        <div class="pun-tiles-row" id="pun-blank-tiles">
          ${Array.from(level.answer)
            .map((ch, idx) => {
              if (state.solvedNow) return `<span class="pun-tile correct">${escapeHtml(ch)}</span>`;
              if (state.hintRevealed && idx === 0) return `<span class="pun-tile hint-tile">${escapeHtml(firstChar)}</span>`;
              return `<span class="pun-tile blank">?</span>`;
            })
            .join('')}
        </div>

        <!-- Wordle 綠/橘/紅推理紀錄（最近 3 筆） -->
        ${
          state.guesses.length
            ? `<div class="pun-guess-history">
                ${state.guesses
                  .slice(-3)
                  .map(
                    (row) => `<div class="pun-tiles-row small">${row.map((t) => `<span class="pun-tile ${t.status}">${escapeHtml(t.ch)}</span>`).join('')}</div>`
                  )
                  .join('')}
                <small style="color:var(--text-muted);text-align:center;display:block;">🟩 字對位對・🟧 字對位錯・🟥 答案裡無此字</small>
              </div>`
            : ''
        }

        ${
          state.hintRevealed && !state.solvedNow
            ? `<div class="music-info-box" style="margin:8px 0;">💡 <strong>首字提示：</strong>「${escapeHtml(firstChar)}${'＿'.repeat(Math.max(0, ansLen - 1))}」（把上下兩格畫面唸快一點！）</div>`
            : ''
        }

        ${
          state.solvedNow
            ? `<div class="emoji-reveal-card" style="margin-top:10px;">
                <span class="badge-pill">✅ 太神啦！諧音破關！</span>
                <div class="emoji-reveal-answer">${escapeHtml(level.answer)}</div>
                <p class="emoji-reveal-explain">${escapeHtml(level.explain)}</p>
                <button type="button" class="btn btn-primary btn-lg btn-block" id="btn-pun-next-lvl" style="margin-top:10px;">
                  ${state.levelIdx + 1 < levels.length ? '前進下一關 ▶' : '🎉 全分類破關！回分類選單'}
                </button>
              </div>`
            : `<form class="music-guess-form" id="form-pun-answer" style="margin-top:10px;">
                <input type="text" id="input-pun-answer" class="action-input" placeholder="輸入 ${ansLen} 個中文字答案…" maxlength="${ansLen + 2}" autocomplete="off" />
                <button type="submit" class="btn btn-primary" id="btn-pun-submit" disabled>確定</button>
              </form>
              <div class="mode-btn-row" style="margin-top:10px;">
                <button type="button" class="btn btn-warning-solid" id="btn-pun-hint" ${state.hintRevealed ? 'disabled' : ''}>${state.hintRevealed ? `💡 已提示：${firstChar}…` : '💡 查看提示（開首字）'}</button>
                <button type="button" class="btn btn-danger" id="btn-pun-skip">⏭️ 跳過此關</button>
              </div>`
        }
      </div>
    `;

    $('btn-pun-to-grid')?.addEventListener('click', () => { soundFX.click(); state.screen = 'grid'; renderPunStage(); });

    const inp = $('input-pun-answer');
    const subBtn = $('btn-pun-submit');
    inp?.addEventListener('input', () => {
      const len = Array.from(inp.value.trim()).length;
      if (subBtn) subBtn.disabled = len !== ansLen;
    });

    $('form-pun-answer')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const raw = inp.value.trim();
      if (Array.from(raw).length !== ansLen) {
        soundFX.no();
        showToast(`這關答案剛好是 ${ansLen} 個字喔！`);
        return;
      }
      const tiles = evaluateWordleTiles(raw, level.answer);
      const allRight = tiles.every((t) => t.status === 'correct');
      if (allRight) {
        state.solvedNow = true;
        const prog = getCatProg(state.catId);
        if (!prog.solved.includes(state.levelIdx)) prog.solved.push(state.levelIdx);
        prog.skipped = prog.skipped.filter((x) => x !== state.levelIdx);
        saveProgress(state.progress);
        renderPunRoomBar();
        soundFX.win();
        triggerConfetti(80);
      } else {
        state.guesses.push(tiles);
        soundFX.no();
      }
      renderPunStage();
      if (!allRight) $('input-pun-answer')?.focus();
    });

    $('btn-pun-hint')?.addEventListener('click', () => {
      soundFX.hint();
      state.hintRevealed = true;
      renderPunStage();
    });

    $('btn-pun-skip')?.addEventListener('click', () => {
      soundFX.click();
      const prog = getCatProg(state.catId);
      if (!prog.solved.includes(state.levelIdx) && !prog.skipped.includes(state.levelIdx)) {
        prog.skipped.push(state.levelIdx);
        saveProgress(state.progress);
      }
      if (state.levelIdx + 1 < levels.length) {
        startLevel(state.catId, state.levelIdx + 1);
        showToast('已標記跳過 ×，隨時可回關卡表雪恥！');
      } else {
        state.screen = 'grid';
        renderPunStage();
      }
    });

    $('btn-pun-next-lvl')?.addEventListener('click', () => {
      soundFX.click();
      if (state.levelIdx + 1 < levels.length) {
        startLevel(state.catId, state.levelIdx + 1);
      } else {
        state.screen = 'categories';
        renderPunStage();
      }
    });
  }

  renderPunRoomBar();
  renderPunStage();

  return {
    joinPartyRoom(decoded, initialRound = 1) {
      const cat = PUN_CATEGORIES[decoded.modeOpt] || PUN_CATEGORIES[0];
      state.room = { code: decoded.code, catIndex: decoded.modeOpt, seed: decoded.seed, round: initialRound };
      startLevel(cat.id, Math.max(0, initialRound - 1));
    }
  };
}
