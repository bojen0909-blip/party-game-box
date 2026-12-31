/**
 * 派對遊戲盒 v4.2 — 第 25 款遊戲：🤪 諧音梗挑戰（xyg.lol 風格 AI 合成雙格插畫版）
 * - 全部 50 關（詞語 15 / 成語 11 / 實物 9 / 生活用品 8 / 職業 7）均使用專屬 AI 合成卡通插畫（完全不用 Emoji 出題！）
 * - 致敬 xyg.lol 經典視覺設計：純白圓角大卡＋手繪波浪天藍邊框雙格漫畫（上格「這是○○」／下格「這是 ______」）
 * - 5 欄關卡地圖（黃色目前關卡 / 綠色 ✓ 已破關 / 粉紅 × 已跳過可雪恥，本機自動存檔）
 * - 空白字數方格 ＋ 繁體中文 Wordle 綠/橘/紅逐字回饋（最多顯示最近 3 筆推理紀錄）
 * - 查看首字提示、跳過此關、過關自動推進＋彩帶慶祝
 * - ✨ 自創雙圖諧音梗關卡（支援上傳手機相簿 2 張圖片自製專屬題目！）
 */

import { soundFX } from './sound.js';
import { PARTY_GAMES, encodePartyRoom, buildPartyShareUrl } from './room-sync.js';

const PUN_PROGRESS_KEY = 'partybox_pun_progress_v2';
const PUN_CUSTOM_KEY = 'partybox_pun_custom_v2';

export const PUN_CATEGORIES = [
  { id: 'words', name: '詞語', emoji: '📝', desc: '看 AI 圖猜詞語', color: '#dbeafe', border: '#60a5fa' },
  { id: 'idioms', name: '成語', emoji: '📚', desc: '看 AI 圖猜成語', color: '#fef3c7', border: '#f59e0b' },
  { id: 'objects', name: '實物', emoji: '🎁', desc: '看 AI 圖猜實物', color: '#dcfce7', border: '#22c55e' },
  { id: 'household', name: '生活用品', emoji: '🏠', desc: '看 AI 圖猜生活用品', color: '#fce7f3', border: '#ec4899' },
  { id: 'jobs', name: '職業', emoji: '👨‍💼', desc: '看 AI 圖猜職業', color: '#ede9fe', border: '#8b5cf6' }
];

const P = (file) => `./assets/pun/${file}.jpg`;

export const PUN_LEVELS = {
  // --- 📝 詞語（15 關 — 100% AI 角色雙格原創插畫） ---
  words: [
    { topLabel: '這是馬', topImg: P('w1_top'), bottomLabel: '這是 ______', bottomImg: P('w1_bot'), answer: '寶馬', explain: '兩匹馬緊緊「抱」在一起＝抱馬 → 諧音「寶馬」！' },
    { topLabel: '這是烏龜', topImg: P('w2_top'), bottomLabel: '這是 ______', bottomImg: P('w2_bot'), answer: '規劃', explain: '烏龜戴畫家帽在「畫」畫＝龜畫 → 諧音「規劃」！' },
    { topLabel: '這是辣椒', topImg: P('w3_top'), bottomLabel: '這是 ______', bottomImg: P('w3_bot'), answer: '摔跤', explain: '穿西裝戴墨鏡超級「帥」的辣「椒」＝帥椒 → 諧音「摔跤」！' },
    { topLabel: '這是桃子', topImg: P('w4_top'), bottomLabel: '這是 ______', bottomImg: P('w4_bot'), answer: '逃跑', explain: '穿球鞋狂奔的「桃」子在「跑」＝桃跑 → 諧音「逃跑」！' },
    { topLabel: '這是魚', topImg: P('w5_top'), bottomLabel: '這是 ______', bottomImg: P('w5_bot'), answer: '愉快', explain: '裝上火箭噴射器的「魚」超級「快」＝魚快 → 諧音「愉快」！' },
    { topLabel: '這是青蛙', topImg: P('w6_top'), bottomLabel: '這是 ______', bottomImg: P('w6_bot'), answer: '挖礦', explain: '青「蛙」戴礦工帽敲「礦」石＝蛙礦 → 諧音「挖礦」！' },
    { topLabel: '這是獅子', topImg: P('w7_top'), bottomLabel: '這是 ______', bottomImg: P('w7_bot'), answer: '失蹤', explain: '「獅」子抱著大時「鐘」＝獅鐘 → 諧音「失蹤」！' },
    { topLabel: '這是蜜蜂', topImg: P('w8_top'), bottomLabel: '這是 ______', bottomImg: P('w8_bot'), answer: '烽火', explain: '蜜「蜂」舉著熊熊「火」把＝蜂火 → 諧音「烽火」！' },
    { topLabel: '這是大象', topImg: P('w9_top'), bottomLabel: '這是 ______', bottomImg: P('w9_bot'), answer: '氣象', explain: '被丟進垃圾桶遺「棄」的大「象」＝棄象 → 諧音「氣象」！' },
    { topLabel: '這是小雞', topImg: P('w10_top'), bottomLabel: '這是 ______', bottomImg: P('w10_bot'), answer: '激動', explain: '小「雞」冷到結冰「凍」住了＝雞凍 → 諧音「激動」！' },
    { topLabel: '這是小雞', topImg: P('w10_top'), bottomLabel: '這是 ______', bottomImg: P('w11_bot'), answer: '機會', explain: '兩隻小「雞」在白板前開「會」＝雞會 → 諧音「機會」！' },
    { topLabel: '這是桃子', topImg: P('w4_top'), bottomLabel: '這是 ______', bottomImg: P('w12_bot'), answer: '淘氣', explain: '「桃」子生「氣」冒白煙爆青筋＝桃氣 → 諧音「淘氣」！' },
    { topLabel: '這是大象', topImg: P('w9_top'), bottomLabel: '這是 ______', bottomImg: P('w13_bot'), answer: '印象', explain: '紅色大「印」章蓋出一隻大「象」＝印章象 → 諧音「印象」！' },
    { topLabel: '這是烏龜', topImg: P('w2_top'), bottomLabel: '這是 ______', bottomImg: P('w14_bot'), answer: '閨蜜', explain: '小烏「龜」緊緊抱著一大罐蜂「蜜」＝龜蜜 → 諧音「閨蜜」！' },
    { topLabel: '這是小豬', topImg: P('j1_top'), bottomLabel: '這是 ______', bottomImg: P('w15_bot'), answer: '珠寶', explain: '小「豬」戴皇冠坐在發光「寶」箱裡＝豬寶 → 諧音「珠寶」！' }
  ],

  // --- 📚 成語（11 關 — 純 AI 雙格插畫 ＋ AI 角色合成成語圖） ---
  idioms: [
    { topLabel: '這是小強', topImg: P('i2_top'), bottomLabel: '這是 ______', bottomImg: P('i2_bot'), answer: '強強聯手', explain: '兩隻小「強」熱情「聯手」牽手＝「強強聯手」！' },
    { topLabel: '這是黃鱔', topImg: P('i1_top'), bottomLabel: '這是 ______', bottomImg: P('i1_bot'), answer: '善有善報', explain: '兩條黃「鱔」深情擁「抱」＝鱔有鱔抱 → 諧音「善有善報」！' },
    { topLabel: '這是馬與柳橙', topImg: P('i3_top'), bottomLabel: '這是 ______', bottomImg: P('i3_bot'), answer: '馬到成功', explain: '「馬」衝線跑「到」「橙」堆奪「功」＝馬到橙功 → 諧音「馬到成功」！' },
    { topLabel: '這是蘋果', topImg: P('i4_top'), bottomLabel: '這是 ______', bottomImg: P('i4_bot'), answer: '平心靜氣', explain: '「蘋」果打坐冥想「心靜氣」和＝蘋心靜氣 → 諧音「平心靜氣」！' },
    { topLabel: '這是青蛙', topImg: P('w6_top'), bottomLabel: '這是 ______', bottomImg: P('i5_bot'), answer: '井底之蛙', explain: '青蛙坐在磚砌水井裡仰望一小片星空＝「井底之蛙」！' },
    { topLabel: '這是馬', topImg: P('w1_top'), bottomLabel: '這是 ______', bottomImg: P('i6_bot'), answer: '走馬看花', explain: '小馬悠哉散步看著眼前滿滿的花朵＝「走馬看花」！' },
    { topLabel: '這是魚', topImg: P('w5_top'), bottomLabel: '這是 ______', bottomImg: P('i7_bot'), answer: '如魚得水', explain: '小魚回到滿滿浪花與水滴裡超開心＝「如魚得水」！' },
    { topLabel: '這是馬', topImg: P('w1_top'), bottomLabel: '這是 ______', bottomImg: P('i8_bot'), answer: '一馬當先', explain: '小馬掛上「第 1 名」金牌率先衝過終點線＝「一馬當先」！' },
    { topLabel: '這是小雞', topImg: P('w10_top'), bottomLabel: '這是 ______', bottomImg: P('i9_bot'), answer: '雞飛蛋打', explain: '小「雞」嚇到「飛」上天、底下的「蛋」摔破「打」碎＝「雞飛蛋打」！' },
    { topLabel: '這是烏龜', topImg: P('w2_top'), bottomLabel: '這是 ______', bottomImg: P('i10_bot'), answer: '歸心似箭', explain: '烏「龜」頂著大愛「心」騎在飛「箭」上狂飆＝龜心似箭 → 諧音「歸心似箭」！' },
    { topLabel: '這是小雞與獅子', topImg: P('i11_top'), bottomLabel: '這是 ______', bottomImg: P('i11_bot'), answer: '機不可失', explain: '小「雞」＋一本「book」書＋「獅」子＝雞 book 獅 → 中英諧音「機不可失」！' }
  ],

  // --- 🎁 實物（9 關 — AI 角色合成創意實物圖） ---
  objects: [
    { topLabel: '這是馬', topImg: P('w1_top'), bottomLabel: '這是 ______', bottomImg: P('o1_bot'), answer: '馬桶', explain: '小「馬」坐進藍色水「桶」裡＝直球「馬桶」！' },
    { topLabel: '這是魚', topImg: P('w5_top'), bottomLabel: '這是 ______', bottomImg: P('o2_bot'), answer: '雨傘', explain: '小「魚」靈活「閃」避路邊的橘白三角錐＝魚閃 → 諧音「雨傘」！' },
    { topLabel: '這是大象', topImg: P('w9_top'), bottomLabel: '這是 ______', bottomImg: P('o3_bot'), answer: '相機', explain: '大「象」和小「雞」手牽手在一起＝象雞 → 諧音「相機」！' },
    { topLabel: '這是蜜蜂', topImg: P('w8_top'), bottomLabel: '這是 ______', bottomImg: P('o4_bot'), answer: '風扇', explain: '可愛蜜「蜂」配上一把展開的大「扇」子＝蜂扇 → 諧音「風扇」！' },
    { topLabel: '這是青蛙', topImg: P('w6_top'), bottomLabel: '這是 ______', bottomImg: P('o6_bot'), answer: '蛙鏡', explain: '青「蛙」戴上超大藍色泳「鏡」＝「蛙鏡」！' },
    { topLabel: '這是小雞', topImg: P('w10_top'), bottomLabel: '這是 ______', bottomImg: P('o7_bot'), answer: '雞排', explain: '四隻小「雞」乖乖「排」成一直線＝雞排隊 → 諧音「雞排」！' },
    { topLabel: '這是大象', topImg: P('w9_top'), bottomLabel: '這是 ______', bottomImg: P('o8_bot'), answer: '象棋', explain: '大「象」坐在紅黑棋盤上下「棋」＝「象棋」！' },
    { topLabel: '這是魚', topImg: P('w5_top'), bottomLabel: '這是 ______', bottomImg: P('o9_bot'), answer: '魚雷', explain: '小「魚」頭上烏雲密布被金色「雷」電劈下來＝「魚雷」！' },
    { topLabel: '這是蘋果', topImg: P('i4_top'), bottomLabel: '這是 ______', bottomImg: P('o10_bot'), answer: '蘋果派', explain: '「蘋果」戴派對帽配氣球彩帶開「派」對＝「蘋果派」！' }
  ],

  // --- 🏠 生活用品（8 關 — AI 角色合成創意生活用品圖） ---
  household: [
    { topLabel: '這是青蛙', topImg: P('w6_top'), bottomLabel: '這是 ______', bottomImg: P('h1_bot'), answer: '襪子', explain: '大青「蛙」抱著咬奶嘴的青蛙小寶寶「子」＝蛙子 → 諧音「襪子」！' },
    { topLabel: '這是大象', topImg: P('w9_top'), bottomLabel: '這是 ______', bottomImg: P('h2_bot'), answer: '橡皮擦', explain: '大「象」的「皮」膚起疹子抓癢「擦」藥膏＝象皮擦 → 諧音「橡皮擦」！' },
    { topLabel: '這是小雞與蜜蜂', topImg: P('h3_top'), bottomLabel: '這是 ______', bottomImg: P('h3_bot'), answer: '吹風機', explain: '小「雞」鼓腮對著蜜「蜂」用力「吹」氣＝吹蜂雞 → 諧音「吹風機」！' },
    { topLabel: '這是小雞', topImg: P('w10_top'), bottomLabel: '這是 ______', bottomImg: P('h4_bot'), answer: '洗衣機', explain: '小「雞」在泡泡木盆裡認真手「洗」「衣」服＝洗衣雞 → 諧音「洗衣機」！' },
    { topLabel: '這是馬', topImg: P('w1_top'), bottomLabel: '這是 ______', bottomImg: P('h5_bot'), answer: '馬克杯', explain: '小「馬」拿著鑿子與木槌正在「刻」石「碑」＝馬刻碑 → 諧音「馬克杯」！' },
    { topLabel: '這是衣服', topImg: P('j2_top'), bottomLabel: '這是 ______', bottomImg: P('h6_bot'), answer: '衣架', explain: '兩件「衣」服戴紅色拳擊手套在打「架」＝衣打架 → 諧音「衣架」！' },
    { topLabel: '這是魚', topImg: P('w5_top'), bottomLabel: '這是 ______', bottomImg: P('h7_bot'), answer: '雨衣', explain: '小「魚」套上一件藍色 T-shirt 穿「衣」服＝魚衣 → 諧音「雨衣」！' },
    { topLabel: '這是大象', topImg: P('w9_top'), bottomLabel: '這是 ______', bottomImg: P('h8_bot'), answer: '冰箱', explain: '整隻大「象」被「冰」封在透明大冰塊裡＝冰象 → 諧音「冰箱」！' }
  ],

  // --- 👨‍💼 職業（7 關 — 純 AI 雙格插畫 ＋ AI 角色合成職業圖） ---
  jobs: [
    { topLabel: '這是小豬', topImg: P('j1_top'), bottomLabel: '這是 ______', bottomImg: P('j1_bot'), answer: '主廚', explain: '小「豬」戴白高帽在「廚」房甩鍋炒菜＝豬廚 → 諧音「主廚」！' },
    { topLabel: '這是衣服', topImg: P('j2_top'), bottomLabel: '這是 ______', bottomImg: P('j2_bot'), answer: '醫生', explain: '「衣」服穿上白袍掛聽診器＝衣生 → 諧音「醫生」！' },
    { topLabel: '這是獅子', topImg: P('w7_top'), bottomLabel: '這是 ______', bottomImg: P('j3_bot'), answer: '司機', explain: '「獅」子戴大盤帽雙手握方向盤＝獅機 → 諧音「司機」！' },
    { topLabel: '這是小雞', topImg: P('w10_top'), bottomLabel: '這是 ______', bottomImg: P('j4_bot'), answer: '機師', explain: '小「雞」戴飛行員護目鏡開飛機＝雞師 → 諧音「機師」！' },
    { topLabel: '這是魚', topImg: P('w5_top'), bottomLabel: '這是 ______', bottomImg: P('j5_bot'), answer: '漁夫', explain: '小「魚」戴竹斗笠拿釣竿釣魚＝魚夫 → 諧音「漁夫」！' },
    { topLabel: '這是獅子', topImg: P('w7_top'), bottomLabel: '這是 ______', bottomImg: P('j6_bot'), answer: '老師', explain: '長白鬍子、戴老花眼鏡拄拐杖的「老」「獅」＝老獅 → 諧音「老師」！' },
    { topLabel: '這是獅子', topImg: P('w7_top'), bottomLabel: '這是 ______', bottomImg: P('j7_bot'), answer: '魔術師', explain: '戴高帽揮舞星星魔杖變「魔術」的「獅」子＝魔術獅 → 諧音「魔術師」！' }
  ]
};

export const TOTAL_BUILTIN_PUN_LEVELS = Object.values(PUN_LEVELS).reduce((s, arr) => s + arr.length, 0);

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
  return {};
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

  for (let i = 0; i < gChars.length; i++) {
    if (gChars[i] === aChars[i]) {
      result[i] = 'correct';
      pool[i] = null;
    }
  }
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
  return `
    <div class="xyg-comic-board">
      <div class="xyg-wavy-frame">
        <div class="xyg-art-box">
          <img src="${escapeHtml(level.topImg)}" alt="${escapeHtml(level.topLabel)}" class="xyg-art-img" />
        </div>
        <div class="xyg-caption">${escapeHtml(level.topLabel)}</div>
      </div>

      <div class="xyg-wavy-frame">
        <div class="xyg-art-box">
          <img src="${escapeHtml(level.bottomImg)}" alt="諧音謎題插畫" class="xyg-art-img" />
        </div>
        <div class="xyg-caption">${escapeHtml(level.bottomLabel)}</div>
      </div>
    </div>
  `;
}

export function initPunGame(hostApi) {
  const { showToast, openQrModal, triggerConfetti } = hostApi;

  const state = {
    screen: 'categories', // categories | grid | play | create
    catId: 'words',
    levelIdx: 0,
    progress: loadProgress(),
    customLevels: loadCustomLevels(),
    guesses: [],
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
    return Object.entries(state.progress)
      .filter(([cid]) => cid !== 'custom')
      .reduce((sum, [, p]) => sum + (p?.solved?.length || 0), 0);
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
        <div class="grb-left"><span>🏆 已破關總計：<strong>${getTotalSolved()} / ${TOTAL_BUILTIN_PUN_LEVELS} 關</strong></span></div>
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
      showToast('這個分類還沒有關卡喔！先上傳圖片自創一關吧！');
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
            <h3>🤪 諧音梗挑戰（AI 合成雙格插畫・選分類破關！）</h3>
            <button type="button" class="btn btn-sm btn-accent" id="btn-pun-open-create">✨ 上傳雙圖自創</button>
          </div>
          <p class="hint-note" style="margin:0 0 12px;">全部 <strong>${TOTAL_BUILTIN_PUN_LEVELS} 關皆為專屬 AI 卡通插畫雙格漫畫</strong>！猜錯立即給 <strong>🟩綠（對位）／🟧橘（錯位）／🟥紅（無字）</strong> Wordle 色塊推理提示！</p>

          <div class="pun-cat-grid">
            ${PUN_CATEGORIES.map((c) => {
              const total = PUN_LEVELS[c.id].length;
              const solved = getCatProg(c.id).solved.length;
              const previewImg = PUN_LEVELS[c.id][0].bottomImg;
              return `
                <button type="button" class="pun-cat-card" data-pcat="${c.id}" style="background:${c.color};border-color:${c.border};">
                  <img src="${previewImg}" alt="${c.name}插畫預覽" class="pun-cat-thumb" />
                  <strong>${c.name}</strong>
                  <small>${c.desc}</small>
                  <span class="badge-pill" style="margin-top:6px;">✅ ${solved} / ${total} 關</span>
                </button>`;
            }).join('')}
            <button type="button" class="pun-cat-card" data-pcat="custom" style="background:#f3e8ff;border-color:#c084fc;">
              <div class="pun-cat-thumb-plus">📷</div>
              <strong>我的自創關卡</strong>
              <small>上傳手機雙圖考朋友</small>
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
      const catMeta = PUN_CATEGORIES.find((c) => c.id === state.catId) || { name: '我的自創關卡', emoji: '📷' };
      const levels = getLevelsForCat(state.catId);
      const prog = getCatProg(state.catId);
      const maxUnlocked = getMaxUnlockedIdx(state.catId);

      stage.innerHTML = `
        <div class="panel">
          <div class="panel-header">
            <button type="button" class="chip-btn" id="btn-pun-back-cats">← 回分類大廳</button>
            <h3>${catMeta.emoji} ${catMeta.name}（點關卡開猜）</h3>
            <span class="badge-pill">✅ ${prog.solved.length} / ${levels.length}</span>
          </div>
          <p class="hint-note" style="margin:0 0 12px;">🟨 黃色＝目前挑戰・🟩 綠色 ✓＝已破關・🩷 粉紅 ×＝已跳過（可隨時回來雪恥）</p>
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

      stage.innerHTML = `
        <div class="panel">
          <div class="panel-header">
            <button type="button" class="chip-btn" id="btn-pun-cr-back">← 返回</button>
            <h3>✨ 上傳雙圖自創諧音關卡</h3>
          </div>
          <p class="hint-note" style="margin:0 0 12px;">從手機相簿上傳「① 上格提示圖」與「② 下格諧音問題圖」，填上答案就能做成跟 xyg.lol 一模一樣的雙格關卡考朋友！</p>
          <form class="action-form-stack" id="form-pun-create">
            <label>① 上格提示文字（例：這是小強）
              <input type="text" class="action-input" id="pc-top-lbl" value="這是" maxlength="16" required />
            </label>
            <label>上傳上格提示圖片（必要）
              <input type="file" id="pc-top-file" accept="image/*" required />
            </label>
            <label>② 下格問題文字（例：這是 ______）
              <input type="text" class="action-input" id="pc-bot-lbl" value="這是 ______" maxlength="16" required />
            </label>
            <label>上傳下格問題圖片（必要）
              <input type="file" id="pc-bot-file" accept="image/*" required />
            </label>
            <label>③ 正確答案（2～6 個中文字）
              <input type="text" class="action-input" id="pc-ans" placeholder="例：強強聯手" maxlength="6" required />
            </label>
            <label>④ 爆笑諧音解說
              <input type="text" class="action-input" id="pc-exp" placeholder="例：兩隻小強聯手就是強強聯手！" maxlength="60" required />
            </label>
            <button type="submit" class="btn btn-primary btn-lg btn-block">🚀 發布雙圖關卡並立刻開玩！</button>
          </form>
        </div>
      `;

      $('btn-pun-cr-back')?.addEventListener('click', () => { soundFX.click(); state.screen = 'categories'; renderPunStage(); });
      const readFile = (inputId, cb) => {
        $(inputId)?.addEventListener('change', (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = () => cb(String(reader.result || ''));
          reader.readAsDataURL(f);
        });
      };
      readFile('pc-top-file', (d) => { topImgData = d; showToast('✅ 已載入上格提示圖片！'); });
      readFile('pc-bot-file', (d) => { bottomImgData = d; showToast('✅ 已載入下格問題圖片！'); });

      $('form-pun-create')?.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!topImgData || !bottomImgData) {
          showToast('請上傳兩張圖片喔！');
          return;
        }
        const ans = $('pc-ans').value.trim();
        if (Array.from(ans).length < 1 || Array.from(ans).length > 6) {
          showToast('答案請輸入 1～6 個字喔！');
          return;
        }
        const newLvl = {
          topLabel: $('pc-top-lbl').value.trim(),
          topImg: topImgData,
          bottomLabel: $('pc-bot-lbl').value.trim(),
          bottomImg: bottomImgData,
          answer: ans,
          explain: $('pc-exp').value.trim()
        };
        state.customLevels.unshift(newLvl);
        saveCustomLevels(state.customLevels);
        soundFX.win();
        showToast('✨ 自創雙圖諧音關卡發布成功！');
        startLevel('custom', 0);
      });
      return;
    }

    // --- 單關遊戲畫面（xyg.lol 潔淨粉藍雙格插畫舞台） ---
    const catMeta = PUN_CATEGORIES.find((c) => c.id === state.catId) || { name: '我的自創關卡', emoji: '📷' };
    const levels = getLevelsForCat(state.catId);
    const level = levels[state.levelIdx];
    const ansLen = Array.from(level.answer).length;
    const firstChar = Array.from(level.answer)[0];

    stage.innerHTML = `
      <div class="xyg-stage-shell">
        <div class="music-round-top" style="margin-bottom:10px;">
          <button type="button" class="chip-btn" id="btn-pun-to-grid">← 關卡表</button>
          <span class="badge-pill">${catMeta.name}</span>
          <span class="badge-pill">第 ${state.levelIdx + 1} / ${levels.length} 關</span>
        </div>

        ${renderTwoPanelComic(level)}

        <!-- 空白字數方格（或破關綠底答案） -->
        <div class="pun-tiles-row" id="pun-blank-tiles">
          ${Array.from(level.answer)
            .map((ch, idx) => {
              if (state.solvedNow) return `<span class="pun-tile correct">${escapeHtml(ch)}</span>`;
              if (state.hintRevealed && idx === 0) return `<span class="pun-tile hint-tile">${escapeHtml(firstChar)}</span>`;
              return `<span class="pun-tile blank"></span>`;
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
            ? `<div class="music-info-box" style="margin:8px 0;">💡 <strong>首字提示：</strong>「${escapeHtml(firstChar)}${'＿'.repeat(Math.max(0, ansLen - 1))}」</div>`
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
            : `<form class="xyg-input-bar" id="form-pun-answer">
                <input type="text" id="input-pun-answer" class="action-input" placeholder="輸入 ${ansLen} 個中文字答案…" maxlength="${ansLen + 2}" autocomplete="off" />
                <button type="submit" class="btn btn-success-solid" id="btn-pun-submit" disabled>確定</button>
              </form>
              <div class="mode-btn-row" style="margin-top:10px;">
                <button type="button" class="btn btn-warning-solid" id="btn-pun-hint" ${state.hintRevealed ? 'disabled' : ''}>${state.hintRevealed ? `💡 已提示：${firstChar}…` : '💡 查看提示'}</button>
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
