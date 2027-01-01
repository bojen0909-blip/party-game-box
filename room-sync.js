/**
 * 全家派對遊戲盒 — 通用 24 款遊戲房間同步引擎 & 完整規則資料庫
 * 零伺服器、100% 靜態部署（GitHub Pages / PWA 離線可用）
 * 每款遊戲皆支援「主揪開房產生 QR Code 與代碼」與「輸入代碼／掃碼加入參與」！
 */

import {
  encodeRoomCode as encodeUcCode,
  decodeRoomCode as decodeUcCode,
  mulberry32,
  shuffleWithRng
} from './game-engine.js';

const BASE32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

export const PARTY_CATEGORIES = [
  { id: 'all', label: '🌟 全部 (26)' },
  { id: 'deduction', label: '🕵️ 推理心機 (4)' },
  { id: 'quiz', label: '🎵 猜謎搶答 (7)' },
  { id: 'creative', label: '😂 搞笑創作 (6)' },
  { id: 'action', label: '⚡ 反應動作 (5)' },
  { id: 'board', label: '🎲 數字桌遊 (4)' }
];

export const PARTY_GAMES = [
  {
    id: 'uc',
    prefix: 'UC',
    category: 'deduction',
    viewId: 'view-uc-setup',
    emoji: '🕵️',
    title: '誰是臥底',
    badge: '單機傳閱・開房同步',
    playersHint: '3～16 人',
    minPlayers: 3,
    maxPlayers: 16,
    defaultPlayers: 6,
    summary: '一句話反差形容抓臥底！內建每人限 3 次詞窮靈感提示、白板翻盤與 160 組台灣題庫。'
  },
  {
    id: 'emoji',
    prefix: 'EM',
    category: 'quiz',
    viewId: 'view-emoji',
    emoji: '🧩',
    title: 'Emoji 猜謎',
    badge: '84題7大類・匿名錯答Top3',
    playersHint: '1～16 人',
    minPlayers: 1,
    maxPlayers: 16,
    defaultPlayers: 4,
    summary: '看表情符號猜電影、成語、台灣美食景點、過年習俗與 🍬🐺 爆笑諧音！揭曉前先看匿名最夯錯答 Top 3！'
  },
  {
    id: 'pun',
    prefix: 'PN',
    category: 'quiz',
    viewId: 'view-pun',
    emoji: '🤪',
    title: '諧音梗挑戰',
    badge: 'AI 合成雙格插畫・Wordle色塊',
    playersHint: '1～16 人',
    minPlayers: 1,
    maxPlayers: 16,
    defaultPlayers: 4,
    summary: '50 關 5 大類 AI 合成卡通雙格漫畫！上格「這是馬」、下格兩匹馬擁抱「這是 ____？」綠橘紅字塊推理＋自創雙圖！',
    isNew: true
  },
  {
    id: 'music',
    prefix: 'MU',
    category: 'quiz',
    viewId: 'view-music',
    emoji: '🎵',
    title: '歌詞接力／前奏猜歌',
    badge: '零版權鎖・越播越長',
    playersHint: '2～16 人',
    minPlayers: 2,
    maxPlayers: 16,
    defaultPlayers: 4,
    summary: '51 首無版權封鎖原曲盲聽搶答＋歌詞接力！老歌新歌豐富曲庫、越播越長、猜出前防劇透鎖定！'
  },
  {
    id: 'chorus',
    prefix: 'CH',
    category: 'quiz',
    viewId: 'view-chorus',
    emoji: '🎤',
    title: '副歌接唱王',
    badge: '播副歌驟停・唱對才得分',
    playersHint: '1～16 人',
    minPlayers: 1,
    maxPlayers: 16,
    defaultPlayers: 4,
    summary: '先播一小段副歌後突然停歌，指定挑戰者接著唱下一句！支援手動 DJ 切歌、停歌處續播原曲驗收與語音／裁判給分，唱對才得分！',
    isNew: true
  },
  {
    id: 'bingo',
    prefix: 'BG',
    category: 'board',
    viewId: 'view-bingo',
    emoji: '🎰',
    title: '派對賓果 Bingo',
    badge: '3×3／4×4大字／5×5・聽牌雷達',
    playersHint: '1～16 人',
    minPlayers: 1,
    maxPlayers: 16,
    defaultPlayers: 6,
    summary: '房號同步叫號＋各自手機產生不重複賓果卡！內建人聲唱號、自動連線與差一格聽牌提示！',
    isNew: true
  },
  {
    id: 'price',
    prefix: 'PR',
    category: 'quiz',
    viewId: 'view-price',
    emoji: '💰',
    title: '台灣估價王',
    badge: '猜物價・盤子鑑定所',
    playersHint: '1～16 人',
    minPlayers: 1,
    maxPlayers: 16,
    defaultPlayers: 4,
    summary: '珍奶、電鍋、年菜、以前多少錢？滑桿與輪流估價淘汰最離譜答案，長輩爸媽超有共鳴！',
    isNew: true
  },
  {
    id: 'dice',
    prefix: 'DC',
    category: 'board',
    viewId: 'view-dice',
    emoji: '🎲',
    title: '台灣十八啦＋吹牛骰',
    badge: '香腸攤4骰・蓋杯5骰',
    playersHint: '2～10 人',
    minPlayers: 2,
    maxPlayers: 10,
    defaultPlayers: 4,
    summary: '過年免找真骰子！一鍵切換傳統香腸攤「十八啦」或蓋杯心理戰「吹牛骰」，音效滿滿！',
    isNew: true
  },
  {
    id: 'sync',
    prefix: 'SY',
    category: 'creative',
    viewId: 'view-sync',
    emoji: '⚡',
    title: '默契大考驗',
    badge: '30秒喊答・比動作・邊緣人',
    playersHint: '2～16 人',
    minPlayers: 2,
    maxPlayers: 16,
    defaultPlayers: 4,
    summary: '喊主題 30 秒同時答（2人一樣得分）、數到三比動作，新增「邊緣人勳章」獨行俠玩法！'
  },
  {
    id: 'bomb',
    prefix: 'BM',
    category: 'board',
    viewId: 'view-bomb',
    emoji: '💣',
    title: '終極密碼',
    badge: '1～100・道具卡・輸家任務',
    playersHint: '2～16 人',
    minPlayers: 2,
    maxPlayers: 16,
    defaultPlayers: 4,
    summary: '步步縮小爆炸安全區間！新增迴轉／指定／跳過／偷看道具卡模式，踩雷抽搞笑任務！'
  },
  {
    id: 'reflex',
    prefix: 'RF',
    category: 'action',
    viewId: 'view-reflex',
    emoji: '⚡',
    title: '反應三合一',
    badge: '完美一秒・手速王・色字大戰',
    playersHint: '1～16 人',
    minPlayers: 1,
    maxPlayers: 16,
    defaultPlayers: 4,
    summary: '全黑盲數秒感、紅綠燈假動作測毫秒、字色錯亂 Stroop 大挑戰！1 人破紀錄或多人 PK 都超嗨！',
    isNew: true
  },
  {
    id: 'draw',
    prefix: 'DR',
    category: 'creative',
    viewId: 'view-draw',
    emoji: '🎨',
    title: '畫畫接力＆你畫我猜',
    badge: '觸控畫板・崩壞史回放',
    playersHint: '2～12 人',
    minPlayers: 2,
    maxPlayers: 12,
    defaultPlayers: 5,
    summary: '手機直接手繪傳畫本（寫→畫→猜→畫），最後投影片回放爆笑走鐘過程！也支援同桌你畫我猜！',
    isNew: true
  },
  {
    id: 'supply',
    prefix: 'SP',
    category: 'action',
    viewId: 'view-supply',
    emoji: '🏃',
    title: '支援前線',
    badge: '限時翻包包・極端尋寶',
    playersHint: '2～16 人',
    minPlayers: 2,
    maxPlayers: 16,
    defaultPlayers: 6,
    summary: '「三支原子筆！」「手機電量最低！」全場限時翻包包衝刺，破冰吵鬧指數最高！',
    isNew: true
  },
  {
    id: 'taboo',
    prefix: 'TB',
    category: 'action',
    viewId: 'view-taboo',
    emoji: '🙊',
    title: '別說那個字＆比手畫腳',
    badge: '禁語逼逼叫・5大比劃包',
    playersHint: '2～16 人',
    minPlayers: 2,
    maxPlayers: 16,
    defaultPlayers: 4,
    summary: '雙模式！避開 4 個禁語形容詞彙（敵隊狂按犯規鈴），或不能講話純肢體比手畫腳！',
    isNew: true
  },
  {
    id: 'wave',
    prefix: 'WV',
    category: 'board',
    viewId: 'view-wave',
    emoji: '🌈',
    title: '蛔蟲大作戰',
    badge: '1～100 價值觀光譜排序',
    playersHint: '2～12 人',
    minPlayers: 2,
    maxPlayers: 12,
    defaultPlayers: 5,
    summary: '每人私抽 1～100 秘密數字，不講數字只講例子（如黑暗料理），全隊吵著由小排到大！',
    isNew: true
  },
  {
    id: 'wink',
    prefix: 'WK',
    category: 'action',
    viewId: 'view-wink',
    emoji: '👁️',
    title: '暗號對上了',
    badge: '眨眼找夥伴・孤單騙子',
    playersHint: '4～12 人',
    minPlayers: 4,
    maxPlayers: 12,
    defaultPlayers: 6,
    summary: '手機私發同組誇張表情（單數人多 1 位孤單騙子），不准說話靠擠眉弄眼偷偷相認！',
    isNew: true
  },
  {
    id: 'anling',
    prefix: 'AL',
    category: 'deduction',
    viewId: 'view-anling',
    emoji: '🎭',
    title: '暗令（行為版臥底）',
    badge: '秘密說話規則・抓演技破綻',
    playersHint: '4～12 人',
    minPlayers: 4,
    maxPlayers: 12,
    defaultPlayers: 6,
    summary: '大家都在偷偷執行秘密說話指令（如每句藏食物），只有臥底指令不同！被抓還能猜指令翻盤！',
    isNew: true
  },
  {
    id: 'bluff',
    prefix: 'BF',
    category: 'quiz',
    viewId: 'view-bluff',
    emoji: '🤥',
    title: '唬爛研究所',
    badge: '冷知識掰假答案・騙票得分',
    playersHint: '2～12 人',
    minPlayers: 2,
    maxPlayers: 12,
    defaultPlayers: 4,
    summary: '台灣超狂冷知識！每人秘密掰一個像真的假答案混進正解一起洗牌投票，騙越多人分越高！',
    isNew: true
  },
  {
    id: 'quip',
    prefix: 'QP',
    category: 'creative',
    viewId: 'view-quip',
    emoji: '🎤',
    title: '幹話擂台',
    badge: '神回覆兩兩PK・救命句',
    playersHint: '2～12 人',
    minPlayers: 2,
    maxPlayers: 12,
    defaultPlayers: 4,
    summary: '兩人同時接同一句爆笑填空（詞窮可按救命句），大螢幕並排匿名對決，全場投票誰最好笑！',
    isNew: true
  },
  {
    id: 'likely',
    prefix: 'LK',
    category: 'creative',
    viewId: 'view-likely',
    emoji: '🎯',
    title: '誰最有可能＆真心話',
    badge: '匿名補一刀・大冒險轉盤',
    playersHint: '2～16 人',
    minPlayers: 2,
    maxPlayers: 16,
    defaultPlayers: 5,
    summary: '投出誰最有可能＋匿名補刀牆（苦主可反殺抓兇手），內建真心話大冒險命運轉盤！',
    isNew: true
  },
  {
    id: 'werewolf',
    prefix: 'WW',
    category: 'deduction',
    viewId: 'view-werewolf',
    emoji: '🐺',
    title: '狼人殺',
    badge: '角色能力卡・語音法官',
    playersHint: '6～12 人',
    minPlayers: 6,
    maxPlayers: 12,
    defaultPlayers: 8,
    summary: '天黑請閉眼！內建預言家／女巫／獵人／守衛能力卡、自動中文語音法官引導與 QR 開房發牌！'
  },
  {
    id: 'avalon',
    prefix: 'AV',
    category: 'deduction',
    viewId: 'view-avalon',
    emoji: '⚔️',
    title: '阿瓦隆',
    badge: '圓桌任務・語音相認',
    playersHint: '5～10 人',
    minPlayers: 5,
    maxPlayers: 10,
    defaultPlayers: 6,
    summary: '梅林、派西維爾、刺客、莫甘娜全角色能力卡！內建相認語音引導、秘密投任務與終極刺殺！'
  },
  {
    id: 'turtle',
    prefix: 'TU',
    category: 'quiz',
    viewId: 'view-turtle',
    emoji: '🐢',
    title: '海龜湯（情境猜謎）',
    badge: '18題精選・電腦自動推理',
    playersHint: '2～16 人',
    minPlayers: 2,
    maxPlayers: 16,
    defaultPlayers: 5,
    summary: '聽離奇湯面問「是／不是／無關」抽絲剝繭！支援電腦自動比對線索與主持人防雷雙視角。'
  },
  {
    id: 'rhythm',
    prefix: 'RH',
    category: 'action',
    viewId: 'view-rhythm',
    emoji: '🥁',
    title: '節奏拍手接龍',
    badge: 'Ｎ的倍數・逛三園',
    playersHint: '2～16 人',
    minPlayers: 2,
    maxPlayers: 16,
    defaultPlayers: 6,
    summary: '內建動感鼓點節拍器＋自動加速！逢 N 倍數／尾數拍手喊口號，或玩經典逛三園接龍！'
  },
  {
    id: 'never',
    prefix: 'NH',
    category: 'creative',
    viewId: 'view-never',
    emoji: '🖐️',
    title: '我從來沒有',
    badge: '互動5指・75+題庫',
    playersHint: '2～16 人',
    minPlayers: 2,
    maxPlayers: 16,
    defaultPlayers: 5,
    summary: '每人伸出 5 根手指！做過就折一根，最快折完 5 根接受小懲罰。支援各自手機折手指！'
  },
  {
    id: 'meme',
    prefix: 'MM',
    category: 'creative',
    viewId: 'view-meme',
    emoji: '🤪',
    title: '表情包模仿大賽',
    badge: 'AI 3D表情・3秒定格',
    playersHint: '2～16 人',
    minPlayers: 2,
    maxPlayers: 16,
    defaultPlayers: 5,
    summary: '8 款 AI 3D 搞笑臉＋20 款插畫＋相簿上傳！限時 3 秒定格模仿，投票贏家當下輪關主！'
  }
];

// 保留前 10 款順序不變以確保既有房號 100% 向下相容，新增 13 款接續編號（由唯一 2 碼前綴＋低 4 位校驗）
const NON_UC_GAMES = [
  'music', 'sync', 'bomb', 'turtle', 'rhythm', 'never', 'meme', 'werewolf', 'avalon', 'emoji',
  'bingo', 'price', 'dice', 'supply', 'taboo', 'reflex', 'wink', 'wave', 'draw', 'bluff', 'quip', 'anling', 'likely', 'pun', 'chorus'
];

const PREFIX_TO_GAME = {
  UC: 'uc',
  MU: 'music',
  SY: 'sync',
  BM: 'bomb',
  TU: 'turtle',
  RH: 'rhythm',
  NH: 'never',
  MM: 'meme',
  WW: 'werewolf',
  AV: 'avalon',
  EM: 'emoji',
  BG: 'bingo',
  PR: 'price',
  DC: 'dice',
  SP: 'supply',
  TB: 'taboo',
  RF: 'reflex',
  WK: 'wink',
  WV: 'wave',
  DR: 'draw',
  BF: 'bluff',
  QP: 'quip',
  AL: 'anling',
  LK: 'likely',
  PN: 'pun',
  CH: 'chorus'
};

/**
 * 編碼通用多人房間代碼（適用全部 24 款遊戲！）
 * - 誰是臥底 (uc)：UC-XXX-XXX
 * - 其他 23 款遊戲：XX-XXX-XXX（30-bit 打包：gIdx4 4b + pVal 4b + modeOpt 6b + seed 16b）
 *   其中 pVal=15 代表 1 人獨享挑戰房，0..14 代表 2..16 人
 */
export function encodePartyRoom(gameId, opts = {}) {
  if (gameId === 'uc') {
    const base = encodeUcCode(opts);
    return `UC-${base}`;
  }
  const gIdx = NON_UC_GAMES.indexOf(gameId);
  if (gIdx < 0) throw new Error('不支援的遊戲代碼');
  const gameMeta = PARTY_GAMES.find((g) => g.id === gameId);
  const rawP = Number(opts.playerCount) || gameMeta.defaultPlayers;
  const playerCount = Math.min(16, Math.max(1, rawP));
  const pVal = playerCount === 1 ? 15 : playerCount - 2; // 0..14 => 2..16, 15 => 1
  const modeOpt = (Number(opts.modeOpt) || 0) & 0x3f;
  const seed = (opts.seed !== undefined ? opts.seed : Math.floor(Math.random() * 65536)) & 0xffff;

  let packed =
    ((gIdx & 0xf) * Math.pow(2, 26)) +
    ((pVal & 0xf) * Math.pow(2, 22)) +
    ((modeOpt & 0x3f) * Math.pow(2, 16)) +
    seed;

  let chars = '';
  for (let i = 0; i < 6; i++) {
    chars = BASE32[packed % 32] + chars;
    packed = Math.floor(packed / 32);
  }
  return `${gameMeta.prefix}-${chars.slice(0, 3)}-${chars.slice(3, 6)}`;
}

/**
 * 解碼任意房間代碼或分享網址（完整支援全部 24 款遊戲！）
 */
export function decodePartyRoom(rawInput) {
  if (!rawInput || typeof rawInput !== 'string') return null;
  let cleaned = rawInput.trim();
  const urlMatch = cleaned.match(/[?&]room=([A-Za-z0-9\-]+)/i);
  if (urlMatch) cleaned = urlMatch[1];

  const compact = cleaned.toUpperCase().replace(/[\s_]/g, '');
  const noDash = compact.replace(/-/g, '');

  // 1. 誰是臥底 (UC + 6碼 或 裸 6碼)
  if (noDash.startsWith('UC') && noDash.length === 8) {
    const uc = decodeUcCode(noDash.slice(2));
    if (!uc) return null;
    return { gameId: 'uc', code: `UC-${uc.code}`, uc };
  }
  if (noDash.length === 6) {
    const uc = decodeUcCode(noDash);
    if (uc) return { gameId: 'uc', code: `UC-${uc.code}`, uc };
  }

  // 2. 其他 23 款遊戲（2碼前綴 + 6碼 Base32 = 8碼）
  if (noDash.length === 8) {
    const prefix = noDash.slice(0, 2);
    const body = noDash.slice(2).replace(/O/g, '0').replace(/[IL]/g, '1');
    const gameId = PREFIX_TO_GAME[prefix];
    if (!gameId || gameId === 'uc') return null;

    let packed = 0;
    for (let i = 0; i < 6; i++) {
      const idx = BASE32.indexOf(body[i]);
      if (idx < 0) return null;
      packed = packed * 32 + idx;
    }
    const seed = packed & 0xffff;
    const rest = Math.floor(packed / 65536);
    const modeOpt = rest & 0x3f;
    const pVal = (rest >> 6) & 0xf;
    const gIdx4 = (rest >> 10) & 0xf;

    const expectedIdx = NON_UC_GAMES.indexOf(gameId);
    if (expectedIdx < 0 || (expectedIdx & 0xf) !== gIdx4) return null;
    const playerCount = pVal === 15 ? 1 : pVal + 2;
    if (playerCount < 1 || playerCount > 16) return null;

    return {
      gameId,
      code: `${prefix}-${body.slice(0, 3)}-${body.slice(3, 6)}`,
      playerCount,
      modeOpt,
      seed
    };
  }

  return null;
}

export function buildPartyShareUrl(code, roundNum = 1) {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('room', code);
  if (roundNum > 1) url.searchParams.set('r', String(roundNum));
  return url.toString();
}

export function seededShuffle(list, seed, salt = 1) {
  const rng = mulberry32(((seed * 2654435761) ^ (salt * 19349663) ^ 0x9e3779b9) >>> 0);
  return shuffleWithRng(list, rng);
}

/* ============================================================================
 * 全 24 款遊戲詳細文字規則大全
 * ============================================================================ */
export const ALL_GAME_RULES = {
  uc: {
    title: '🕵️ 誰是臥底｜詳細規則',
    players: '建議 3～16 人（6～10 人最刺激）',
    goal: '透過輪流一句話描述詞彙製造反差笑點，揪出潛伏在人群中的臥底與白板！',
    steps: [
      '【領詞】支援「單機輪流傳閱」或「主持人開房產生 QR Code／代碼各自用手機看詞」。平民拿到相同「平民詞」，臥底拿到相近「臥底詞」，白板完全沒有詞。',
      '【一句話反差形容】由首發玩家開始，每人輪流用一句話形容手上的詞，越生活化越容易激出反差笑點！',
      '【詞窮靈感提示（嚴格限 3 次）】詞窮時可點「💡 詞窮靈感提示」抽不爆雷的創意形容角度，但每人每局嚴格限用 3 次！',
      '【投票與 PK】全員說完投票淘汰最高票者，平票則進入 PK 再補一句重投。',
      '【勝負判定】臥底與白板全滅 → 平民勝；存活平民數 ≤ 臥底數 → 臥底勝；白板存活到最後 2 人或淘汰時猜中平民詞 → 白板逆轉勝！'
    ],
    tips: '🚫 不可說出詞彙內任何一個字，也不能拆字、說諧音或提示字數！'
  },
  werewolf: {
    title: '🐺 狼人殺｜詳細規則與角色能力',
    players: '建議 6～12 人（支援 1 位真人法官或由 App 全程自動語音帶場！）',
    goal: '好人陣營透過發言推理找出並放逐所有狼人；狼人陣營則在夜晚襲擊並隱藏身分，消滅所有神職或平民（屠邊）即獲勝！',
    steps: [
      '【發牌與開房】設定 6～12 人與角色板子（預言家、女巫、獵人、守衛），可單機輪流翻牌或開房產生 QR Code／代碼讓每人用自己手機翻看專屬身分與「角色能力說明卡」！',
      '【天黑語音進程】點擊「🎙️ 一鍵自動夜晚語音引導」（或逐段按鈕播報），跟著人聲法官依序喚醒：守衛 → 狼人 → 預言家 → 女巫執行夜間技能！',
      '【天亮公布與發言】天亮後公布昨晚平安夜或出局名單，存活玩家輪流發言盤邏輯（可搭配倒數計時器）。',
      '【白天放逐投票】所有人同時指認最像狼人的玩家，最高票者發表遺言後出局（獵人出局可開槍帶走一人）。',
      '【勝負條件】所有狼人出局 → 好人陣營勝利！所有神職出局或所有平民出局（屠邊規則）→ 狼人陣營勝利！'
    ],
    tips: '🃏 隨時點狼人殺頁面裡的「🃏 查看全部角色能力卡」，新手立刻搞懂預言家、女巫、獵人與守衛怎麼玩！'
  },
  avalon: {
    title: '⚔️ 阿瓦隆｜詳細規則與圓桌任務',
    players: '建議 5～10 人（無須淘汰出局，全員從頭嘴砲到尾！）',
    goal: '正義藍方（亞瑟陣營）需成功完成 3 次任務並保護梅林不被刺殺；邪惡紅方（莫德雷德陣營）需破壞 3 次任務，或在最後成功刺殺梅林逆轉勝！',
    steps: [
      '【發牌與相認】設定 5～10 人（內含梅林、派西維爾、刺客、莫甘娜等角色卡片），可開房 QR 掃碼各自看牌（卡片內建自動夜晚視角提示！），並點擊「🎙️ 播放阿瓦隆相認語音」營造滿滿儀式感！',
      '【組隊與公投】每輪隊長依照該輪規定人數挑選隊員出任務，全場舉手公開表決是否同意此隊伍（過半數同意才出發；若連續 5 次否決則壞人直接獲勝）。',
      '【秘密投任務卡】出任務的隊員使用 App 秘密投入「✅ 任務成功」或「❌ 任務失敗」（好人只能投成功！），洗牌後揭曉結果：只要出現 1 張失敗票任務即失敗（7人以上第 4 輪需 2 張失敗票）。',
      '【五戰三勝】先累積 3 次任務失敗 → 邪惡紅方立即獲勝！先累積 3 次任務成功 → 進入最終高潮「🗡️ 刺客刺殺梅林階段」！',
      '【終極刺殺】刺客與壞人討論後指認 1 名玩家：若精準指認出梅林 → 壞人逆轉勝！指錯人 → 正義藍方大獲全勝！'
    ],
    tips: '🧙 梅林雖然知道所有壞人是誰，但發言千萬別太像開天眼，否則最後被刺客一刀帶走就前功盡棄啦！'
  },
  music: {
    title: '🎵 歌詞接力／前奏猜歌｜詳細規則',
    players: '建議 2～16 人（支援「電腦主持輸入歌名」與「真人主持手動判定」雙模式！）',
    goal: '從 3 秒前奏開始「越播越長直到猜出」！內建 24 首無版權封鎖正版原曲，老歌新歌各半並支援年齡性別客製與猜前防劇透！',
    steps: [
      '【選擇主持模式】「🤖 電腦主持」：全場一起盲聽，直接在手機輸入歌名自動模糊比對給分（3秒+3分、6秒+2分、其他+1分）；「👑 真人主持」：主持人可偷看謎底卡判定搶答或接力得分！',
      '【猜出前嚴格防劇透】未猜出前全面隱藏年代、歌名、歌手與封面，按錯不露字數，放心盲聽！',
      '【越播越長直到猜出】第 1 次按播 3 秒，沒猜出再按自動延長 6 → 10 → 15 → 22 → 30 秒 → 完整試聽！',
      '【年齡性別客製＆搜尋加歌】支援老歌新歌各半、隨機熱門、依參與者年齡性別客製歌單，以及搜尋歌名一鍵加歌！'
    ],
    tips: '💡 iPhone 請先解除側邊靜音鍵並調大音量！'
  },
  sync: {
    title: '⚡ 默契大考驗｜詳細規則',
    players: '建議 2～16 人',
    goal: '考驗同桌家人朋友的心電感應，包含「30 秒齊聲喊答案」、「數到三比動作」與新增「🫠 邊緣人勳章」玩法！',
    steps: [
      '【模式 A：30 秒齊聲喊答案】抽一個生活主題（如：便利商店飲料、過年必吃），倒數結束 3-2-1 同時大喊出來！2 人以上講一樣 ＋1 分、全員一樣 ＋2 分！',
      '【加碼：🫠 邊緣人勳章】開啟後，若某位玩家講出「全場唯一不一樣」的孤單答案，立刻把「🫠 邊緣人勳章」掛到他頭上！持有邊緣人勳章期間無法奪冠，快靠下輪撞詞甩掉它！',
      '【模式 B：數到三比動作】喊出動作詞（如：招財貓、投籃），大家不偷看彼此，3-2-1 瞬間擺出 Pose 比看誰動作一樣！'
    ],
    tips: '✨ 還可輸入新增自己家的專屬梗題！'
  },
  bomb: {
    title: '💣 終極密碼｜詳細規則',
    players: '建議 2～16 人',
    goal: '在 1～100（或 1～500）之間輪流猜數字，避免踩中秘密終極密碼！新增「🃏 道具卡模式」讓心理戰大翻轉！',
    steps: [
      '【設定與主持】可選「🤖 電腦主持」系統隨機抽密碼，或「👑 真人主持」偷設秘密數字陷害大家！',
      '【輪流縮範圍】每次沒猜中安全範圍立刻縮小，炸彈引信越燒越短！',
      '【加碼：🃏 道具卡模式】開啟後每人開局領道具卡：「🔁 迴轉」反轉順序、「👉 指定」點名別人代猜、「⏭️ 跳過」閃過這輪、「👁️ 偷看線索」偷偷得知密碼在上半還是下半段！',
      '【踩雷任務】猜中終極密碼立刻引爆！輸家按「🎰 抽輸家任務」接受倒飲料或真心話答題！'
    ],
    tips: '🔥 當範圍只剩最後 1 個數字被迫必中時，輪到的人也算引爆喔！'
  },
  turtle: {
    title: '🐢 海龜湯（情境猜謎）｜詳細規則',
    players: '建議 2～16 人',
    goal: '聽完看似離奇的簡短事件結局（湯面），透過問「是／不是／無關」逐步推理出真相（湯底）！',
    steps: [
      '【三種視角】「🤖 電腦主持」讓主揪不看答案也能一起輸入關鍵詞比對線索；「👑 真人主持」看湯底配音效鈕回應；「🕵️ 進房防雷筆記」純看湯面作筆記！',
      '【是非題推理】大家輪流發問，主持人點擊螢幕大按鈕「⭕ 是」、「❌ 不是」、「➖ 無關」、「🔥 超接近」！',
      '【3 條漸進提示】卡關時逐條開提示，最後拼出完整真相即可揭開湯底！'
    ],
    tips: '🌟 內建 18 題依難度分級，也可自創海龜湯考大家！'
  },
  rhythm: {
    title: '🥁 節奏拍手接龍｜詳細規則',
    players: '建議 2～16 人',
    goal: '跟著內建鼓點節拍器邊拍手邊接龍，反應慢或唸錯立刻淘汰！',
    steps: [
      '【Ｎ的倍數】設定禁數 N（如 7）與替代口號（拍手兩下／喊過），遇到 N 的倍數或尾數有 N（如 7、14、17）絕不能唸出數字！',
      '【逛三園】齊喊「星期天，逛三園，什麼園？」抽出園區主題，跟著鼓點輪流喊出不重複的詞！',
      '【自動加速】開啟「🔥 自動加速地獄模式」，每 8 拍越打越快保證全場笑翻！'
    ],
    tips: '📡 裁判可開「地雷雷達」讓螢幕自動閃紅燈幫忙抓犯規！'
  },
  never: {
    title: '🖐️ 我從來沒有｜詳細規則',
    players: '建議 2～16 人',
    goal: '每人伸出 5 根手指，輪流說一件沒做過的事，有做過就折一根，最快折完 5 根受小懲罰！',
    steps: [
      '【伸出 5 根手指】單機支援多人追蹤，開房模式讓每支手機成為自己專屬的 5 根互動手指！',
      '【輪流出題】可口頭爆料，或抽內建 75+ 題庫（親子／上班學生／聚會爆笑）。',
      '【折完受罰】有做過就誠實點折一根手指！最快歸零 0 根的人按「🎰 抽懲罰」！'
    ],
    tips: '😂 專講自己沒做過但懷疑大家幹過的糗事，最容易一次收割全桌手指！'
  },
  meme: {
    title: '🤪 表情包模仿大賽｜詳細規則',
    players: '建議 2～16 人',
    goal: '每輪抽出誇張表情包，其他人限時 3 秒內模仿定格，投票選出最像或最好笑的人當下一輪關主！',
    steps: [
      '【抽表情包】從 8 張 AI 3D 搞笑表情＋20 款卡通插畫抽 1 張，或上傳手機相簿醜照！',
      '【3 秒喀嚓定格】按「📸 開始 3 秒限時模仿」倒數 3-2-1 快門閃光定格！',
      '【投票換關主】點擊最像或最好笑的玩家加 1 分，他將自動成為下一輪「👑 關主」！'
    ],
    tips: '📱 開房同步後大家手機同時看到表情包，遠端視訊也能玩！'
  },
  emoji: {
    title: '🧩 Emoji 猜謎｜詳細規則',
    players: '1～16 人（支援 1 人自己猜，也支援多人開房同猜！）',
    goal: '看螢幕上的表情符號打字猜電影、成語、台灣美食景點、過年習俗與 🍬🐺 爆笑諧音（共 84 題 7 大類），越快猜對分越高！',
    steps: [
      '【看 Emoji 打字搶答】每題 45 秒，10 秒內秒答 ＋5 分，越快答對分數越高！',
      '【無限次重猜免丟臉】猜錯不扣分，想試多少腦洞答案都可以！系統只匿名統計錯答與人數。',
      '【兩段爆笑揭曉】先按「😂 先公布最夯錯答 Top 3」（只秀答案與人數，絕不公開是誰），笑完再點「🎉 翻開正解與解說」！'
    ],
    tips: '🍬🐺 秘訣：遇到諧音題別想太嚴肅，直接把每個 Emoji 的中文唸快一點就瞬間秒懂！'
  },
  bingo: {
    title: '🎰 派對賓果 Bingo｜詳細規則',
    players: '1～16 人（支援 3×3 速戰、4×4 長輩大字版、5×5 經典！）',
    goal: '開房同步叫號順序、每人手機產生獨一無二賓果卡，最快連成指定線數大喊「BINGO！」獲勝！',
    steps: [
      '【選擇格數與連線目標】可選 3×3（1～15、連 2 線超快戰）、4×4（1～30、長輩超大字最舒服）或 5×5 經典（1～50、中央 FREE 格、連 3 線或 5 線）。',
      '【主揪叫號＋各自領卡】開房產生 QR Code／代碼後，大家選不同座號就會各自拿到完全不同的賓果卡！主揪端按「🎱 搖下一顆球」會自動搭配中文語音唱號！',
      '【聽牌雷達＆BINGO 慶祝】點擊格子蓋章，系統自動計算已完成連線數；只要「差 1 格就連線」立即亮起「🔥 聽牌！」警示，達標瞬間放滿螢幕彩帶！'
    ],
    tips: '👵 過年陪阿公阿嬤玩推薦選「4×4 長輩大字版」，字體超大、10 分鐘一局剛剛好！'
  },
  price: {
    title: '💰 台灣估價王｜詳細規則',
    players: '1～16 人（支援單人「盤子鑑定所」滑桿模式＆多人輪流估價賽！）',
    goal: '看各種台灣日常用品、手搖飲、年菜與懷舊古早物價，猜出最接近真實售價的數字！',
    steps: [
      '【選擇模式與主題包】5 大台灣主題（吃吃喝喝、2026 物價、年菜年貨、以前多少錢、奇怪小物），支援「1 人盤子鑑定所（6 題滑桿測盤子指數）」或「多人估價大賽」！',
      '【估價規則】每人依序輸入（或拖滑桿）估價；可選擇開啟「🚫 不能超過實價（超過直接爆掉 0 分）」經典電視節目規則！',
      '【緊張淘汰揭曉】全員出價完畢後，按「揭曉」從最離譜的估價一路公佈到最準確的估價王，並秀出真實價格與爆笑評語！'
    ],
    tips: '🛒 猜「以前多少錢」主題時，記得叫爸媽跟阿公阿嬤一起上陣，他們超強！'
  },
  dice: {
    title: '🎲 台灣十八啦＋吹牛骰｜詳細規則',
    players: '2～10 人（免帶實體骰子，手機搖一搖隨時開局！）',
    goal: '一鍵切換兩種台灣最經典骰子遊戲：過年香腸攤《十八啦》與聚會心理戰《吹牛骰》！',
    steps: [
      '【模式 A：台灣十八啦】每人先押 1～3 根香腸籌碼，輪流擲 4 顆骰子：四顆全同叫「🔥 一色通殺」、一對配兩顆 6 叫「👑 十八啦（12點最大）」、一對配兩顆 1 叫「💀 BG（3點最小）」；若沒對子就「無點重擲」！',
      '【模式 B：吹牛骰】每人 5 顆骰蓋在杯裡（可單機傳手機掀蓋偷看，或開房各自用自己手機看專屬 5 顆骰）！輪流喊「全場總共有幾個幾點」（預設 1 點萬用，喊「齋」則 1 不萬用、輸贏加倍），懷疑上一家唬爛就大喊「💥 開！」全場翻杯驗骰！'
    ],
    tips: '🌭 玩十八啦時可以真的拿零食或撲克牌當香腸籌碼，年節氣氛瞬間拉滿！'
  },
  supply: {
    title: '🏃 支援前線｜詳細規則',
    players: '2～16 人（建議分 2～4 隊翻包包搶分！）',
    goal: '電腦隨機喊出指定物品或極端條件，全場限時翻包包、找身上物品衝到前面奪分！',
    steps: [
      '【抽題與啟動倒數】從 4 大主題包（經典翻包包、聚會版、尾牙過年、極端挑戰如「手機電量最低／最舊發票」）抽一題，按下倒數按鈕播放超緊張配樂！',
      '【全場尋寶搶答】大家拼命湊出指定數量的物品（例如「三支原子筆」「兩張不同顏色悠遊卡」），先湊齊或拿出最誇張條件的隊伍大喊「拿到了！」',
      '【裁判加分】點隊伍按鈕給 ＋1 分（超級神速或超爆笑可按 ＋2 分），看哪隊是今晚的收納哆啦A夢！'
    ],
    tips: '⚠️ 提醒大家翻包包與奔跑時注意桌角與飲料安全，別撞翻湯碗啦！'
  },
  taboo: {
    title: '🙊 別說那個字＆比手畫腳｜詳細規則',
    players: '2～16 人（兩隊輪流 60 秒衝刺！）',
    goal: '雙模式合體！玩「別說那個字」考驗避開禁語的嘴砲功力，或玩「比手畫腳」考驗純肢體搞笑演技！',
    steps: [
      '【模式 A：別說那個字（Taboo）】出題者看螢幕上的「目標詞」與下方「4 個紅牌禁語」，在 60 秒內狂形容讓隊友猜出來，絕不能講出目標詞或任何一個禁語！敵隊派人坐旁邊盯螢幕，一抓到犯規立刻狂拍超大「🚨 犯規逼逼叫！」扣分跳題！',
      '【模式 B：比手畫腳（Charades）】5 大主題包（經典、動物、職業、成語、台灣日常），表演者不能說話、不能發聲、不能比字，純靠身體搞笑演出讓大家猜！'
    ],
    tips: '🚨 敵隊按「犯規逼逼叫」音效超級欠揍，是全場笑點來源！'
  },
  reflex: {
    title: '⚡ 反應三合一｜詳細規則',
    players: '1～16 人（1 人刷新紀錄，多人輪流 PK 排行榜！）',
    goal: '集結三款 30 秒超魔性快節奏反應小遊戲：完美一秒、手速王、色字大戰！',
    steps: [
      '【⏱️ 完美一秒】系統出目標秒數（如 7.42 秒），開始後讀秒 3 秒畫面立刻變全黑！靠自己心裡默數按下停止：越接近目標越神，但「超過目標哪怕 0.01 秒」立刻響警報爆掉！',
      '【🚦 手速王】緊盯紅燈，變成「🟢 綠燈」瞬間點擊螢幕測毫秒速度！小心系統會穿插「🟡 黃燈假動作」或「🔵 藍燈別按」誘餌，搶跑直接算偷跑失敗！',
      '【🧠 色字大戰（眼見為憑就輸了）】60 秒連擊賽！每題考「看字的意思」或「看字的顏色」或「看箭頭方向」，別被大腦直覺騙了，連對越多倍率越高！'
    ],
    tips: '🔥 非常適合等人點餐、或大遊戲中場休息時拿來比誰洗碗、誰買飲料！'
  },
  wink: {
    title: '👁️ 暗號對上了｜詳細規則',
    players: '4～12 人（單數人會有 1 位超刺激「🦊 孤單騙子」！）',
    goal: '全場兩兩配成一對秘密表情暗號，全程不准說話、不准偷給別人看螢幕，只靠偷偷對眼擠眉弄眼找到你的另一半！',
    steps: [
      '【秘密領取表情暗號】單機輪流翻牌或開房各自選座號看手機：每兩個人會拿到一模一樣的誇張表情（例如 😉 單眼眨眼、😗 嘟嘴、😤 鼓腮幫子）。若是單數人，多出來的 1 位就是「🦊 孤單騙子」——全場沒有人跟他一樣，他必須靠亂拋媚眼把別人騙走！',
      '【無聲對眼搜尋】啟動計時，所有人環顧四周偷偷對目標做出你的表情暗號，千萬別太誇張被別人發現你們是一對！',
      '【相認揭曉】覺得找到另一半就同時舉手喊「暗號對上了！」，按螢幕揭曉配對名單：配對成功雙雙得分；不小心跟「孤單騙子」相認就由騙子大獲全勝！'
    ],
    tips: '😂 跟長輩或平時很正經的朋友擠眉弄眼，三秒內保證全場破功大笑！'
  },
  wave: {
    title: '🌈 蛔蟲大作戰（1～100 價值觀光譜）｜詳細規則',
    players: '2～12 人（全體合作，目標排對整排不扣光愛心！）',
    goal: '每人手裡藏著一個 1～100 的秘密數字，不准說出數字，只能針對主題講一個符合強度的例子，全場討論把大家的牌由小到大排成一列！',
    steps: [
      '【抽光譜主題＆私看數字】例如主題是「1 分：超幸福美食 ⇄ 100 分：毀滅級黑暗料理」。每人透過單機翻牌或開房各自座號偷看自己的 1～100 秘密數字。',
      '【給例子不講數字】依序說出（或輸入）你的代表物！例如抽到 95 分可以講「香菜皮蛋臭豆腐冰淇淋」，抽到 12 分講「熱騰騰珍珠奶茶」。',
      '【全場吵架排隊＆逐張翻牌】大家討論覺得誰比較小、誰比較大，用螢幕上下鍵排好隊後「從小到大逐張翻開數字」！只要後面數字比前面小就扣 1 顆 ❤️ 愛心，撐到全部翻完愛心還沒歸零就全隊過關！'
    ],
    tips: '🗣️ 玩這款最好笑的地方是「你覺得 70 分的東西，別人居然覺得只有 20 分」的價值觀大衝撞！'
  },
  draw: {
    title: '🎨 畫畫接力＆你畫我猜｜詳細規則',
    players: '2～12 人（手機／平板觸控畫板直接畫！）',
    goal: '雙模式繪圖派對！「畫畫接力」看題目經過大家的手怎麼從恐龍走鐘成不明生物；「你畫我猜」考驗靈魂畫手與隊友默契！',
    steps: [
      '【模式 A：🎨 畫畫接力（傳畫本）】單機輪傳！第 1 棒輸入（或隨機抽）一句爆笑題目 → 第 2 棒看完題目用手指在畫板畫出來 → 第 3 棒只能看上一張畫猜出一句話 → 第 4 棒看那句話再畫… 傳完最後一棒按「🎬 投影片大回放」，一頁頁笑看整條崩壞史！',
      '【模式 B：🖌️ 你畫我猜（同桌快猜）】出題者先偷看題目並蓋牌，在 60 秒內用畫板作畫（禁止寫文字與注音），同桌玩家搶答猜對立即加分！'
    ],
    tips: '🖍️ 畫得越爛、越像外星生物，回放時全場笑聲越大，手殘黨反而最吃香！'
  },
  bluff: {
    title: '🤥 唬爛研究所｜詳細規則',
    players: '2～12 人（2～3 人可開啟「🤖 電腦亂入假答案」一起騙！）',
    goal: '面對超冷門的台灣與世界冷知識，每人秘密掰出一個「聽起來超像真的」假答案，混進真相裡讓大家猜，猜對真相或成功騙到別人都得分！',
    steps: [
      '【看題目秘密掰假答案】螢幕顯示一道冷知識（例如：「台灣第一家 24 小時便利商店原本開在台北市哪條路？」），大家輪流拿手機秘密輸入自己掰的假答案（別跟真的一樣，也不能太瞎讓人一眼看穿！）。',
      '【匿名洗牌投票】系統將所有人的假答案與「真正答案」隨機洗牌並排顯示（完全隱藏作者），大家輪流投票選出「你覺得哪一個才是真的」！',
      '【揭曉計分＆冷知識解說】選中真實答案 ＋2 分；每有一位朋友被你的唬爛答案騙走，你就額外獲得 ＋1 分「唬爛王騙票分」！'
    ],
    tips: '🧠 最高明的唬爛秘訣：加上具體數字、地名或聽起來很專業的假專有名詞，大家最容易上鉤！'
  },
  quip: {
    title: '🎤 幹話擂台｜詳細規則',
    players: '2～12 人（神回覆兩兩 PK，最終回合雙倍魔王分！）',
    goal: '兩位挑戰者針對同一個爆笑情境填空題各自寫下神回覆，大螢幕匿名並排對決，由全場觀眾投票誰比較好笑！',
    steps: [
      '【兩人秘密寫神回覆】抽出一道生活／職場／全家版填空題（如：「過年親戚問怎麼還沒交男女朋友，最霸氣的回法是＿＿＿」），兩位對決玩家輪流秘密輸入答案；萬一想不到可以按「🆘 救命句」讓系統幫你填（贏了拿半分）！',
      '【大螢幕匿名 VS 對決】兩句答案並排亮在大螢幕上，全場唸出來笑完後一起投票（直接點螢幕幫左邊或右邊累積票數）！',
      '【揭曉作者與魔王關】票高者獲勝得分！最後一輪開啟「🔥 雙倍魔王關」讓落後者隨時逆轉翻盤！'
    ],
    tips: '🎤 推薦把兩句神回覆用「新聞主播或八點檔語氣」大聲唸出來，笑果直接加倍！'
  },
  anling: {
    title: '🎭 暗令（行為版誰是臥底）｜詳細規則',
    players: '4～12 人（零伺服器房號發牌，演戲派最愛！）',
    goal: '這一次大家不是藏詞彙，而是藏「秘密說話行為規則」！每個人都在演戲，只有臥底拿到的暗令不太一樣！',
    steps: [
      '【領取秘密暗令】單機翻牌或開房各自選座號看牌：好人陣營拿到同一條行為暗令（例如「每次發言都要偷偷提到一種食物」），臥底拿到極相似但不同的暗令（例如「每次發言都要偷偷提到一種飲料」）。',
      '【聊天執行任務】系統抽一個日常話題，大家輪流發言閒聊，一邊自然地完成自己的秘密暗令、一邊盯緊誰演得特別不自然！覺得誰很可疑就點他的「👀 可疑 +1」標記！',
      '【投票與臥底反殺】討論結束投票抓出臥底！若臥底不幸被揪出，還擁有「最後一次猜出好人暗令」的機會——猜中立刻逆轉翻盤！'
    ],
    tips: '🎭 暗令千萬不要太刻意重複，越自然融入聊天句子裡越難被抓包！'
  },
  likely: {
    title: '🎯 誰最有可能＆真心話大冒險｜詳細規則',
    players: '2～16 人（聚會炒熱氣氛雙神器！）',
    goal: '收錄兩款萬年不敗聚會王牌：《誰最有可能（附匿名補一刀牆）》與《真心話大冒險命運轉盤》！',
    steps: [
      '【模式 A：🎯 誰最有可能（匿名補一刀）】抽一題（如「誰最有可能半夜偷吃冰箱？」），大家輪流點一位人選並偷偷寫下一句「匿名補刀理由」。投票結束先揭曉最高票苦主、再一張張翻開匿名補刀牆！苦主還能點「🗡️ 反殺抓兇手」猜某句補刀是誰寫的，猜中反扣兇手分數！',
      '【模式 B：🎲 真心話大冒險轉盤】按轉盤隨機挑出幸運苦主 → 苦主自選「💬 真心話」或「🔥 大冒險」→ 螢幕抽出 3 張卡片由全場表決最想看他做哪張 → 完成後全場評分過關！'
    ],
    tips: '❤️ 家人長輩同樂可以切到「暖心版／家人版」，溫馨又爆笑絕不尷尬！'
  },
  pun: {
    title: '🤪 諧音梗挑戰｜詳細規則',
    players: '1～16 人（支援 1 人闖關解鎖 5 大分類，也支援多人開房同關搶答！）',
    goal: '看可愛雙格漫畫（上格介紹物體，下格爆笑變形留白），聯想超鬧台灣諧音答案，靠綠橘紅 Wordle 色塊推理破關！',
    steps: [
      '【5 大分類 50 關 AI 插畫闖關】收錄「詞語、成語、實物、生活用品、職業」五大分類關卡表，全部採用可愛 AI 雙格漫畫插畫！過關亮綠勾 ✓、跳過標粉紅 × 隨時回來雪恥！',
      '【看雙格漫畫猜諧音】例如上格「這是馬」、下格兩匹馬抱在一起「這是 ____？」→ 抱馬就是「寶馬」！下方空白方格會顯示精準字數！',
      '【Wordle 綠橘紅字塊回饋】輸入滿字數送出猜錯也沒關係！🟩 綠色＝字對位置對、🟧 橘色＝字在答案裡但位置錯、🟥 紅色＝沒有這個字，無限次推理到破關！',
      '【查看提示／跳過／自創關卡】卡關可按「💡 查看提示」顯示第一個字，或按「⏭️ 跳過此關」先闖下一關！還能上傳 2 張相簿照片自創專屬諧音關卡考朋友！'
    ],
    tips: '💡 破關秘訣：把上格的物體名稱和下格的動作唸在一起，唸越快越容易瞬間笑出來秒解！'
  },
  chorus: {
    title: '🎤 副歌接唱王｜詳細規則',
    players: '1～16 人（支援 2～8 位挑戰者輪流計分、隨機抽接唱者，也可開房同步歌單！）',
    goal: '系統先播放一小段超洗腦副歌，突然切斷停歌後，輪到的挑戰者必須馬上接著唱出下一句歌詞——唱對了才拿分數！',
    steps: [
      '【挑選歌單與停歌難度】內建 59 首零版權封鎖 Apple iTunes 30 秒高音質原曲（經典老歌＋流行新歌＋KTV 必唱神曲），也可線上搜歌加進自己的專屬歌單！停歌支援 5 秒地獄、8 秒標準、12 秒佛心與「手動 DJ 切歌」。',
      '【播副歌 → 突然停歌 → 接唱下一句】按下播放後大家專心跟旋律，音樂驟停瞬間立刻換指定挑戰者開口接唱（可設 10 秒／15 秒倒數壓力計時，也可開盲唱模式停歌前隱藏歌名）！',
      '【原曲對答案＆唱對才得分】現場裁判可點「🔊 從停歌處播原曲對答案！」核對音準與歌詞，完美唱對 ＋2 分、大致唱對 ＋1 分、唱錯或忘詞 0 分並抽一條爆笑小懲罰；也能切換「🤖 電腦驗詞」用麥克風語音收音或打字自動計算字詞命中率！'
    ],
    tips: '🎛️ 最嗨玩法：派一位氣氛組當 DJ 選「手動 DJ 切歌」，故意卡在副歌最高潮前半個字按下「就在這停！」，全場保證笑到岔氣！'
  }
};
