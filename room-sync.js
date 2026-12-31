/**
 * 全家派對遊戲盒 — 通用 10 款遊戲房間同步引擎 & 完整規則資料庫
 * 零伺服器、100% 靜態部署（GitHub Pages / PWA 離線可用）
 * 每款遊戲皆支援「主持人開房產生 QR Code 與代碼」與「輸入代碼／掃碼加入參與」！
 */

import {
  encodeRoomCode as encodeUcCode,
  decodeRoomCode as decodeUcCode,
  mulberry32,
  shuffleWithRng
} from './game-engine.js';

const BASE32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

export const PARTY_GAMES = [
  {
    id: 'uc',
    prefix: 'UC',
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
    id: 'werewolf',
    prefix: 'WW',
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
    id: 'music',
    prefix: 'MU',
    viewId: 'view-music',
    emoji: '🎵',
    title: '歌詞接力／前奏猜歌',
    badge: 'YouTube 3秒・年齡客製',
    playersHint: '2～16 人',
    minPlayers: 2,
    maxPlayers: 16,
    defaultPlayers: 4,
    summary: 'YouTube 播 3 秒盲聽搶答＋歌詞接力！老歌新歌各半、可依年齡性別客製歌單與手動加歌。'
  },
  {
    id: 'sync',
    prefix: 'SY',
    viewId: 'view-sync',
    emoji: '⚡',
    title: '默契大考驗',
    badge: '30秒喊答案・比動作',
    playersHint: '2～16 人',
    minPlayers: 2,
    maxPlayers: 16,
    defaultPlayers: 4,
    summary: '雙模式！喊主題 30 秒同時答（2人一樣得分），或喊詞後數到三同桌比動作！'
  },
  {
    id: 'bomb',
    prefix: 'BM',
    viewId: 'view-bomb',
    emoji: '💣',
    title: '終極密碼',
    badge: '1～100・輸家任務',
    playersHint: '2～16 人',
    minPlayers: 2,
    maxPlayers: 16,
    defaultPlayers: 4,
    summary: '1～100 步步縮小爆炸安全區間！踩中終極密碼瞬間引爆，抽倒飲料或真心話答題任務。'
  },
  {
    id: 'turtle',
    prefix: 'TU',
    viewId: 'view-turtle',
    emoji: '🐢',
    title: '海龜湯（情境猜謎）',
    badge: '18題精選・防雷雙視角',
    playersHint: '2～16 人',
    minPlayers: 2,
    maxPlayers: 16,
    defaultPlayers: 5,
    summary: '主持人唸湯面，大家只問「是／不是／無關」抽絲剝繭！進房支援主持人防雷湯底＆玩家筆記。'
  },
  {
    id: 'rhythm',
    prefix: 'RH',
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
    viewId: 'view-meme',
    emoji: '🤪',
    title: '表情包模仿大賽',
    badge: '3秒定格・投票換關主',
    playersHint: '2～16 人',
    minPlayers: 2,
    maxPlayers: 16,
    defaultPlayers: 5,
    summary: '20 款爆笑誇張表情包＋上傳手機相簿！限時 3 秒定格模仿，投票最像贏家晉升下輪關主！'
  },
  {
    id: 'emoji',
    prefix: 'EM',
    viewId: 'view-emoji',
    emoji: '🧩',
    title: 'Emoji 猜謎',
    badge: '諧音梗・匿名錯答Top3',
    playersHint: '1～16 人',
    minPlayers: 1,
    maxPlayers: 16,
    defaultPlayers: 4,
    summary: '看表情符號打字猜電影、成語、台灣美食與 🍬🐺 爆笑諧音！揭曉前先公布匿名最夯錯答前三名！'
  }
];

const NON_UC_GAMES = ['music', 'sync', 'bomb', 'turtle', 'rhythm', 'never', 'meme', 'werewolf', 'avalon', 'emoji'];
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
  EM: 'emoji'
};

/**
 * 編碼通用多人房間代碼（適用全部 10 款遊戲！）
 * - 誰是臥底 (uc)：UC-XXX-XXX（30-bit 完整編碼）
 * - 其他 9 款遊戲：XX-XXXXXX（30-bit 打包：gameIdx 4b + playerCount 4b + modeOpt 6b + seed 16b）
 */
export function encodePartyRoom(gameId, opts = {}) {
  if (gameId === 'uc') {
    const base = encodeUcCode(opts);
    return `UC-${base}`;
  }
  const gIdx = NON_UC_GAMES.indexOf(gameId);
  if (gIdx < 0) throw new Error('不支援的遊戲代碼');
  const gameMeta = PARTY_GAMES.find((g) => g.id === gameId);
  const playerCount = Math.min(16, Math.max(2, Number(opts.playerCount) || gameMeta.defaultPlayers));
  const pVal = playerCount - 2; // 0..14 (4 bits)
  const modeOpt = (Number(opts.modeOpt) || 0) & 0x3f; // 0..63 (6 bits)
  const seed = (opts.seed !== undefined ? opts.seed : Math.floor(Math.random() * 65536)) & 0xffff; // 16 bits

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
 * 解碼任意房間代碼或分享網址（完整支援全部 10 款遊戲！）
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

  // 2. 其他 9 款遊戲（2碼前綴 + 6碼 Base32 = 8碼）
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
    const gIdx = (rest >> 10) & 0xf;

    if (NON_UC_GAMES[gIdx] !== gameId) return null;
    const playerCount = pVal + 2;
    if (playerCount < 2 || playerCount > 16) return null;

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
 * 全 10 款遊戲詳細文字規則大全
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
    players: '建議 6～12 人（支援 1 位語音法官或由 App 全程自動語音帶場！）',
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
    players: '建議 5～10 人（無須主持人淘汰出局，全員從頭嘴砲到尾！）',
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
    players: '建議 2～16 人（支援「有主持人判定」與「無主持人輸歌名自動判定」雙模式！）',
    goal: '從 3 秒前奏開始「越播越長直到猜出」！內建華語經典老歌 50% 與抖音／流行新歌 50%，並可依參與者年齡性別客製歌單！',
    steps: [
      '【選擇有無主持人】「🤖 無主持人模式」：全場一起盲聽，在自己手機輸入歌名由系統自動模糊比對給分（越早猜中分越高：3秒+3分、6秒+2分、其他+1分）！「👑 有主持人模式」：主持人可點謎底卡偷看正解，聽大家搶答或唱接力歌詞後一鍵給分或延長播放！',
      '【越播越長直到猜出】第 1 次按播 3 秒，沒猜出再按自動延長成 6 秒 → 10 秒 → 15 秒 → 22 秒 → 30 秒 → ♾️ 無上限一直播到有人猜出來！也可隨時切換「跳副歌越播越長」。',
      '【年齡性別客製＆手動加歌】支援老歌新歌各半、全隨機熱門、依參與者年齡層＋性別量身打造歌單，以及貼上任意 YouTube 網址手動加歌！',
      '【開房同玩】主持人建立房間產生 QR Code／代碼，進房玩家先填年齡性別報到，即可在自己手機同步輸入歌名搶答或按搶答鈴！'
    ],
    tips: '💡 iPhone 請先解除側邊靜音鍵並調大音量！無主持人模式輸入歌名會自動忽略標點、空白與簡繁差異。'
  },
  sync: {
    title: '⚡ 默契大考驗｜詳細規則',
    players: '建議 2～16 人',
    goal: '考驗同桌家人朋友平時的喜好與心電感應，包含「30 秒齊聲喊答案」與「數到三比動作」兩大模式！',
    steps: [
      '【模式 A：30 秒齊聲喊答案】抽一個生活主題（如：便利商店飲料、過年必吃），啟動 30 秒倒數配樂思考，最後 3-2-1 同時大喊出來！',
      '【得分規則】只要有「2 個人以上」講出一樣的答案就 ＋1 分！全員一樣大滿貫 ＋2 分！',
      '【模式 B：數到三比動作】喊出動作詞（如：招財貓、投籃、超人飛），大家不偷看彼此，3-2-1 瞬間擺出 Pose 比看誰動作一樣！',
      '【開房同步】建立房間分享 QR Code，大家手機同步看到題目並一起倒數！'
    ],
    tips: '✨ 還可輸入新增自己家的專屬梗題！'
  },
  bomb: {
    title: '💣 終極密碼｜詳細規則',
    players: '建議 2～16 人',
    goal: '在 1～100（或 1～500）之間輪流猜數字，避免踩中秘密藏起來的終極密碼！',
    steps: [
      '【設定人數】選擇 2～16 人與範圍（1～100 或 1～500），可開房讓大家同步報數。',
      '【輪流縮範圍】每次沒猜中，安全範圍會立刻縮小，炸彈引信越燒越短！',
      '【踩雷任務】猜中終極密碼立刻引爆！輸家按「🎰 抽輸家任務」決定要負責倒飲料、真心話快問快答或可愛挑戰！'
    ],
    tips: '🔥 當範圍只剩最後 1 個數字被迫必中時，輪到的人也算引爆喔！'
  },
  turtle: {
    title: '🐢 海龜湯（情境猜謎）｜詳細規則',
    players: '建議 2～16 人（1 位主持人 ＋ 其餘皆為偵探）',
    goal: '主持人唸出離奇簡短事件結局（湯面），其他人只能問「是／不是／無關」逐步推理出真相（湯底）！',
    steps: [
      '【雙視角防雷】開房後主持人選「👑 主持人視角」看湯底，進房玩家選「🕵️ 玩家視角」只看湯面＆寫筆記，絕不暴雷！',
      '【是非題推理】大家輪流發問，主持人點擊螢幕大按鈕「⭕ 是」、「❌ 不是」、「➖ 無關」、「🔥 超接近」附帶音效回應！',
      '【3 條漸進提示】卡關時可逐條開提示，最後拼出完整真相即可揭開湯底！'
    ],
    tips: '🌟 內建 18 題依難度分級，也可點下方自創自己的海龜湯考大家！'
  },
  rhythm: {
    title: '🥁 節奏拍手接龍｜詳細規則',
    players: '建議 2～16 人',
    goal: '跟著內建鼓點節拍器邊拍手邊接龍，反應慢或唸錯立刻淘汰！',
    steps: [
      '【Ｎ的倍數】設定禁數 N（如 7）與替代口號（拍手兩下／喊過），從 1 報數遇到 N 的倍數或尾數有 N（如 7、14、17）絕不能唸數字！',
      '【逛三園】齊喊「星期天，逛三園，什麼園？」抽出水果園／動物園／夜市園等主題，跟著鼓點輪流喊出不重複的詞！',
      '【自動加速】開啟「🔥 自動加速地獄模式」，每 8 拍越打越快保證全場笑翻！'
    ],
    tips: '📡 裁判可開「地雷雷達」讓螢幕自動閃紅燈幫忙抓犯規！'
  },
  never: {
    title: '🖐️ 我從來沒有｜詳細規則',
    players: '建議 2～16 人',
    goal: '每人伸出 5 根手指，輪流說一件沒做過的事，有做過就折一根，最快折完 5 根受小懲罰！',
    steps: [
      '【伸出 5 根手指】單機支援多人追蹤，開房模式則讓每支手機成為自己專屬的 5 根互動手指！',
      '【輪流出題】可自由口頭爆料，或抽內建 75+ 題庫（親子／上班學生／聚會爆笑）。',
      '【折完受罰】有做過就誠實點折一根手指！最快歸零 0 根的人按「🎰 抽懲罰」！'
    ],
    tips: '😂 專講自己沒做過但懷疑大家幹過的糗事，最容易一次收割全桌手指！'
  },
  meme: {
    title: '🤪 表情包模仿大賽｜詳細規則',
    players: '建議 2～16 人',
    goal: '每輪抽出誇張表情包，其他人限時 3 秒內模仿定格，投票選出最像或最好笑的人當下一輪關主！',
    steps: [
      '【抽表情包】本輪關主從 20 款誇張卡通表情包抽 1 張，或從手機相簿上傳搞笑照片！',
      '【3 秒喀嚓定格】按「📸 開始 3 秒限時模仿」倒數 3-2-1 快門閃光定格！',
      '【投票換關主】點擊最像或最好笑的玩家加 1 分，他將自動成為下一輪「👑 關主」！'
    ],
    tips: '📱 開房同步後，大家手機同時看到表情包並同步 3 秒定格，遠端視訊也能玩！'
  },
  emoji: {
    title: '🧩 Emoji 猜謎｜詳細規則',
    players: '1～16 人（支援 1 人自己動腦獨享，也支援多人開房 QR 掃碼同猜！）',
    goal: '看螢幕上的幾個表情符號，用手機打字猜電影、成語、台灣美食或超爆笑諧音梗（如 🍬🐺＝螳螂），越快猜對分數越高！',
    steps: [
      '【看 Emoji 打字搶答】每題計時 45 秒！越快答對分數越高（10秒內 +5分、20秒內 +4分、30秒內 +3分、其他 +2分）。',
      '【猜錯免丟臉、無限次重猜】猜錯完全不扣分，想試多少腦洞答案都可以！系統會匿名收集所有猜錯的答案與人數。',
      '【高潮第一段：匿名錯答 Top 3！】揭曉正解前，先按「😂 先公布最夯錯答 Top 3」—— 只顯示大家猜最多的前三個搞笑答案和人數，絕不公開是誰猜的，保證全場笑翻！',
      '【高潮第二段：翻開正解與解說】大家笑完之後，再按下「🎉 翻開正解與解說」，揭開超神腦洞（像 🍬🐺 糖狼就是螳螂啦！）。',
      '【電腦主持／真人主持】預設「🤖 電腦主持」自動判分讓主揪也能一起猜；切「👑 真人主持」可偷看正解帶全場氣氛！'
    ],
    tips: '🍬🐺 秘訣：遇到諧音題千萬別想太認真，直接把每個 Emoji 的中文名字唸快一點就會瞬間開竅！'
  }
};
