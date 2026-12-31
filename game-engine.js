/**
 * 誰是臥底 — 核心規則引擎（含每人最多 3 次詞窮提示控管）& 免伺服器多人房號同步演算法
 */

import {
  BUILTIN_CATEGORIES,
  getPairsByCategoryIds,
  getBuiltinCategoryMask,
  categoryIdsFromMask,
  getDescribeHint
} from './words.js';

const BASE32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const USED_PAIRS_KEY = 'undercover_used_pairs_v1';

export const MAX_PLAYER_HINTS = 3;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleWithRng(array, rng = Math.random) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getRecommendedRoles(playerCount) {
  if (playerCount <= 4) return { undercover: 1, blank: 0 };
  if (playerCount <= 6) return { undercover: 1, blank: 0 };
  if (playerCount <= 8) return { undercover: 2, blank: 0 };
  if (playerCount <= 10) return { undercover: 2, blank: 1 };
  if (playerCount <= 13) return { undercover: 3, blank: 1 };
  return { undercover: 4, blank: 1 };
}

export function validateRoleConfig(playerCount, undercoverCount, blankCount) {
  const p = Math.min(16, Math.max(3, Number(playerCount) || 6));
  let b = Math.min(2, Math.max(0, Number(blankCount) || 0));
  let u = Math.min(5, Math.max(1, Number(undercoverCount) || 1));

  while (p - u - b <= u || p - u - b < 2) {
    if (b > 0) b--;
    else if (u > 1) u--;
    else break;
  }
  return {
    playerCount: p,
    undercoverCount: u,
    blankCount: b,
    civilianCount: p - u - b
  };
}

function loadUsedPairKeys() {
  try {
    const raw = localStorage.getItem(USED_PAIRS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveUsedPairKeys(keys) {
  try {
    localStorage.setItem(USED_PAIRS_KEY, JSON.stringify(keys.slice(-300)));
  } catch {
    // ignore
  }
}

export function resetUsedPairs() {
  try {
    localStorage.removeItem(USED_PAIRS_KEY);
  } catch {
    // ignore
  }
}

export function getUnusedCount(selectedCategoryIds) {
  const pool = getPairsByCategoryIds(selectedCategoryIds);
  const used = new Set(loadUsedPairKeys());
  return pool.filter((item) => !used.has(`${item.pair[0]}|${item.pair[1]}`)).length;
}

export function createLocalGame({
  playerNames,
  undercoverCount,
  blankCount,
  selectedCategoryIds,
  timerSeconds = 60,
  blankCanGuess = true,
  revealOnEliminate = true
}) {
  const config = validateRoleConfig(playerNames.length, undercoverCount, blankCount);
  const pool = getPairsByCategoryIds(selectedCategoryIds);
  if (!pool.length) {
    throw new Error('請至少選擇一個包含題目的題庫分類！');
  }

  let usedKeys = loadUsedPairKeys();
  const usedSet = new Set(usedKeys);
  let candidates = pool.filter((item) => !usedSet.has(`${item.pair[0]}|${item.pair[1]}`));

  if (!candidates.length) {
    const poolKeySet = new Set(pool.map((item) => `${item.pair[0]}|${item.pair[1]}`));
    usedKeys = usedKeys.filter((k) => !poolKeySet.has(k));
    candidates = pool;
  }

  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  usedKeys.push(`${chosen.pair[0]}|${chosen.pair[1]}`);
  saveUsedPairKeys(usedKeys);

  const swap = Math.random() < 0.5;
  const civilianWord = swap ? chosen.pair[1] : chosen.pair[0];
  const undercoverWord = swap ? chosen.pair[0] : chosen.pair[1];

  const roles = [];
  for (let i = 0; i < config.civilianCount; i++) roles.push('civilian');
  for (let i = 0; i < config.undercoverCount; i++) roles.push('undercover');
  for (let i = 0; i < config.blankCount; i++) roles.push('blank');

  const shuffledRoles = shuffleWithRng(roles);

  const players = playerNames.slice(0, config.playerCount).map((name, idx) => {
    const role = shuffledRoles[idx];
    return {
      id: idx + 1,
      name: (name || '').trim() || `${idx + 1} 號玩家`,
      role,
      word: role === 'civilian' ? civilianWord : role === 'undercover' ? undercoverWord : '',
      alive: true,
      eliminatedRound: null,
      hintsUsed: 0,
      hintHistory: []
    };
  });

  const nonBlankIndices = players
    .map((p, i) => (p.role !== 'blank' ? i : -1))
    .filter((i) => i >= 0);
  const starterIndex = nonBlankIndices.length
    ? nonBlankIndices[Math.floor(Math.random() * nonBlankIndices.length)]
    : Math.floor(Math.random() * players.length);

  return {
    mode: 'local',
    categoryName: chosen.categoryName,
    categoryEmoji: chosen.emoji,
    civilianWord,
    undercoverWord,
    players,
    round: 1,
    currentDealIndex: 0,
    starterIndex,
    direction: Math.random() < 0.5 ? 'clockwise' : 'counterclockwise',
    timerSeconds,
    blankCanGuess,
    revealOnEliminate,
    winner: null,
    winReason: '',
    eliminationHistory: []
  };
}

/**
 * 消耗指定玩家 1 次「詞窮形容提示」（每人每局嚴格上限 3 次！）
 */
export function consumePlayerHint(game, playerId) {
  const player = game.players.find((p) => p.id === playerId);
  if (!player) return { ok: false, reason: '找不到玩家' };
  if (player.hintsUsed >= MAX_PLAYER_HINTS) {
    return {
      ok: false,
      exhausted: true,
      remaining: 0,
      history: player.hintHistory
    };
  }
  const hint = getDescribeHint({
    role: player.role,
    word: player.word,
    categoryName: game.categoryName,
    attemptIndex: player.hintsUsed
  });
  player.hintsUsed += 1;
  player.hintHistory.push(hint);
  return {
    ok: true,
    hint,
    used: player.hintsUsed,
    remaining: MAX_PLAYER_HINTS - player.hintsUsed,
    history: player.hintHistory
  };
}

export function evaluateGameWinner(players) {
  const alive = players.filter((p) => p.alive);
  const aliveCiv = alive.filter((p) => p.role === 'civilian');
  const aliveUnd = alive.filter((p) => p.role === 'undercover');
  const aliveBlank = alive.filter((p) => p.role === 'blank');

  if (aliveUnd.length === 0 && aliveBlank.length === 0) {
    return { winner: 'civilian', reason: '所有臥底與白板均已被成功揪出！' };
  }
  if (aliveUnd.length > 0 && (aliveCiv.length <= aliveUnd.length || alive.length <= 2)) {
    return {
      winner: 'undercover',
      reason: `臥底成功潛伏到最後（存活 ${aliveUnd.length} 名臥底 vs ${aliveCiv.length} 名平民）！`
    };
  }
  if (aliveUnd.length === 0 && aliveBlank.length > 0 && (alive.length <= 2 || aliveCiv.length <= aliveBlank.length)) {
    return {
      winner: 'blank',
      reason: '白板在毫無詞彙的情況下成功隱匿到最後，逆天獲勝！'
    };
  }
  return null;
}

export function eliminatePlayer(game, playerId) {
  const target = game.players.find((p) => p.id === playerId && p.alive);
  if (!target) return { target: null, pendingBlankGuess: false, result: null };

  target.alive = false;
  target.eliminatedRound = game.round;
  game.eliminationHistory.push({
    round: game.round,
    playerId: target.id,
    name: target.name,
    role: target.role
  });

  if (target.role === 'blank' && game.blankCanGuess) {
    return { target, pendingBlankGuess: true, result: null };
  }

  const result = evaluateGameWinner(game.players);
  if (result) {
    game.winner = result.winner;
    game.winReason = result.reason;
  } else {
    game.round += 1;
    const aliveIndices = game.players
      .map((p, idx) => (p.alive ? idx : -1))
      .filter((idx) => idx >= 0);
    if (aliveIndices.length) {
      game.starterIndex = aliveIndices[Math.floor(Math.random() * aliveIndices.length)];
    }
  }
  return { target, pendingBlankGuess: false, result };
}

export function resolveBlankGuess(game, guessText) {
  const cleanGuess = (guessText || '').trim().toLowerCase();
  const cleanTarget = game.civilianWord.trim().toLowerCase();

  if (cleanGuess && cleanGuess === cleanTarget) {
    game.winner = 'blank';
    game.winReason = `白板精準猜中平民詞「${game.civilianWord}」，絕地翻盤獨贏！`;
    return { correct: true, winner: 'blank' };
  }

  const result = evaluateGameWinner(game.players);
  if (result) {
    game.winner = result.winner;
    game.winReason = result.reason;
    return { correct: false, winner: result.winner };
  }

  game.round += 1;
  const aliveIndices = game.players
    .map((p, idx) => (p.alive ? idx : -1))
    .filter((idx) => idx >= 0);
  if (aliveIndices.length) {
    game.starterIndex = aliveIndices[Math.floor(Math.random() * aliveIndices.length)];
  }
  return { correct: false, winner: null };
}

/* ============================================================================
 * 免伺服器 6 碼多人房號同步演算法 (Crockford Base32)
 * ============================================================================ */

export function encodeRoomCode({ playerCount, undercoverCount, blankCount, categoryMask, seed }) {
  const cfg = validateRoleConfig(playerCount, undercoverCount, blankCount);
  const pVal = cfg.playerCount - 3;
  const uVal = cfg.undercoverCount - 1;
  const bVal = cfg.blankCount;
  const mVal = (categoryMask & 31) || 31;
  const sVal = (seed !== undefined ? seed : Math.floor(Math.random() * 65536)) & 0xffff;

  let packed =
    ((pVal & 0xf) * Math.pow(2, 26)) +
    ((uVal & 0x7) * Math.pow(2, 23)) +
    ((bVal & 0x3) * Math.pow(2, 21)) +
    ((mVal & 0x1f) * Math.pow(2, 16)) +
    sVal;

  let chars = '';
  for (let i = 0; i < 6; i++) {
    const idx = packed % 32;
    chars = BASE32[idx] + chars;
    packed = Math.floor(packed / 32);
  }
  return `${chars.slice(0, 3)}-${chars.slice(3, 6)}`;
}

export function decodeRoomCode(rawCode) {
  if (!rawCode || typeof rawCode !== 'string') return null;
  let cleaned = rawCode.trim();
  // 若使用者直接貼上整個分享網址，自動擷取 room 參數
  const matchUrl = cleaned.match(/[?&]room=([A-Za-z0-9\-]+)/i);
  if (matchUrl) cleaned = matchUrl[1];

  const normalized = cleaned
    .toUpperCase()
    .replace(/[\s\-_]/g, '')
    .replace(/O/g, '0')
    .replace(/[IL]/g, '1');

  if (normalized.length !== 6) return null;

  let packed = 0;
  for (let i = 0; i < 6; i++) {
    const idx = BASE32.indexOf(normalized[i]);
    if (idx < 0) return null;
    packed = packed * 32 + idx;
  }

  const sVal = packed & 0xffff;
  const rest = Math.floor(packed / 65536);
  const mVal = rest & 0x1f;
  const bVal = (rest >> 5) & 0x3;
  const uVal = (rest >> 7) & 0x7;
  const pVal = (rest >> 10) & 0xf;

  const playerCount = pVal + 3;
  const undercoverCount = uVal + 1;
  const blankCount = bVal;

  if (playerCount < 3 || playerCount > 16) return null;
  if (undercoverCount < 1 || undercoverCount > 5) return null;
  if (blankCount > 2 || mVal === 0) return null;

  const checked = validateRoleConfig(playerCount, undercoverCount, blankCount);
  if (
    checked.playerCount !== playerCount ||
    checked.undercoverCount !== undercoverCount ||
    checked.blankCount !== blankCount
  ) {
    return null;
  }

  return {
    code: `${normalized.slice(0, 3)}-${normalized.slice(3, 6)}`,
    playerCount,
    undercoverCount,
    blankCount,
    civilianCount: checked.civilianCount,
    categoryMask: mVal,
    categoryIds: categoryIdsFromMask(mVal),
    seed: sVal
  };
}

export function computeSyncedRound(roomInfo, roundNum = 1) {
  const safeRound = Math.max(1, Math.floor(Number(roundNum) || 1));
  const pool = getPairsByCategoryIds(roomInfo.categoryIds, false);

  const poolRng = mulberry32((roomInfo.seed * 2654435761) ^ 0x9e3779b9);
  const shuffledPool = shuffleWithRng(pool, poolRng);
  const chosen = shuffledPool[(safeRound - 1) % shuffledPool.length];

  const roundRng = mulberry32((roomInfo.seed * 73856093) ^ (safeRound * 19349663) ^ 0x5bd1e995);
  const swap = roundRng() < 0.5;
  const civilianWord = swap ? chosen.pair[1] : chosen.pair[0];
  const undercoverWord = swap ? chosen.pair[0] : chosen.pair[1];

  const roles = [];
  for (let i = 0; i < roomInfo.civilianCount; i++) roles.push('civilian');
  for (let i = 0; i < roomInfo.undercoverCount; i++) roles.push('undercover');
  for (let i = 0; i < roomInfo.blankCount; i++) roles.push('blank');

  const shuffledRoles = shuffleWithRng(roles, roundRng);
  const seats = shuffledRoles.map((role, idx) => ({
    seatNumber: idx + 1,
    role,
    word: role === 'civilian' ? civilianWord : role === 'undercover' ? undercoverWord : ''
  }));

  const nonBlankSeats = seats.filter((s) => s.role !== 'blank');
  const starterSeat = nonBlankSeats.length
    ? nonBlankSeats[Math.floor(roundRng() * nonBlankSeats.length)].seatNumber
    : Math.floor(roundRng() * seats.length) + 1;

  const direction = roundRng() < 0.5 ? '順時針' : '逆時針';

  return {
    roundNum: safeRound,
    categoryName: chosen.categoryName,
    categoryEmoji: chosen.emoji,
    civilianWord,
    undercoverWord,
    seats,
    starterSeat,
    direction
  };
}

export function createRoomShareUrl(roomCode, roundNum = 1) {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('room', roomCode);
  if (roundNum > 1) url.searchParams.set('r', String(roundNum));
  return url.toString();
}

export { BUILTIN_CATEGORIES, getBuiltinCategoryMask, getDescribeHint };
