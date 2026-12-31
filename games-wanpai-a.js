/**
 * 派對遊戲盒 v4.0 — 新增免伺服器派對遊戲模組 A（7 款）
 * 1. 🎰 派對賓果 Bingo (bingo)
 * 2. 💰 台灣估價王 (price)
 * 3. 🎲 台灣十八啦＋吹牛骰 (dice)
 * 4. 🏃 支援前線 (supply)
 * 5. 🙊 別說那個字＆比手畫腳 (taboo)
 * 6. ⚡ 反應三合一：完美一秒／手速王／色字大戰 (reflex)
 * 7. 👁️ 暗號對上了 (wink)
 */

import {
  PRICE_PACKS,
  PRICE_ITEMS,
  SUPPLY_PACKS,
  TABOO_CARDS,
  CHARADES_PACKS,
  WINK_EMOJIS
} from './wanpai-data.js';
import { soundFX, voiceNarrator } from './sound.js';
import { PARTY_GAMES, encodePartyRoom, buildPartyShareUrl, seededShuffle } from './room-sync.js';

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

export function initWanpaiGamesA(hostApi) {
  const { showToast, openQrModal, openActionModal, closeActionModal, triggerConfetti } = hostApi;

  const activeRooms = {
    bingo: null,
    price: null,
    dice: null,
    supply: null,
    taboo: null,
    reflex: null,
    wink: null
  };

  function renderRoomBar(gameId, containerId, { getCreateOpts, onRoundChange }) {
    const box = $(containerId);
    if (!box) return;
    const room = activeRooms[gameId];
    const meta = PARTY_GAMES.find((g) => g.id === gameId);
    if (!room) {
      box.innerHTML = `
        <div class="grb-left"><span>📱 本機／離線同桌模式</span></div>
        <button type="button" class="btn btn-sm btn-accent" data-cr="${gameId}">📲 開房產生 QR／代碼</button>
      `;
      box.querySelector(`[data-cr="${gameId}"]`).addEventListener('click', () => {
        soundFX.win();
        const opts = getCreateOpts ? getCreateOpts() : {};
        const seed = Math.floor(Math.random() * 65536);
        const code = encodePartyRoom(gameId, { ...opts, seed });
        activeRooms[gameId] = { gameId, code, playerCount: opts.playerCount || meta.defaultPlayers, modeOpt: opts.modeOpt || 0, seed, round: 1 };
        renderRoomBar(gameId, containerId, { getCreateOpts, onRoundChange });
        onRoundChange?.(activeRooms[gameId]);
        openQrModal(code, buildPartyShareUrl(code, 1), `${meta.emoji} ${meta.title}`);
      });
    } else {
      box.innerHTML = `
        <div class="grb-left">
          <span class="badge-pill">🌐 房號 <strong class="mono-accent">${room.code}</strong></span>
          <span class="badge-pill">第 ${room.round} 局</span>
        </div>
        <div class="grb-right">
          <button type="button" class="chip-btn" data-prev="${gameId}">◀</button>
          <button type="button" class="chip-btn" data-next="${gameId}">下一局 ▶</button>
          <button type="button" class="chip-btn accent-chip" data-qr="${gameId}">📲 QR</button>
          <button type="button" class="chip-btn" data-leave="${gameId}">離房</button>
        </div>
      `;
      box.querySelector(`[data-prev="${gameId}"]`).addEventListener('click', () => {
        if (room.round <= 1) return;
        soundFX.click();
        room.round -= 1;
        renderRoomBar(gameId, containerId, { getCreateOpts, onRoundChange });
        onRoundChange?.(room);
      });
      box.querySelector(`[data-next="${gameId}"]`).addEventListener('click', () => {
        soundFX.flip();
        room.round += 1;
        renderRoomBar(gameId, containerId, { getCreateOpts, onRoundChange });
        onRoundChange?.(room);
      });
      box.querySelector(`[data-qr="${gameId}"]`).addEventListener('click', () => {
        soundFX.click();
        openQrModal(room.code, buildPartyShareUrl(room.code, room.round), `${meta.emoji} ${meta.title}`);
      });
      box.querySelector(`[data-leave="${gameId}"]`).addEventListener('click', () => {
        soundFX.click();
        activeRooms[gameId] = null;
        renderRoomBar(gameId, containerId, { getCreateOpts, onRoundChange });
        showToast('已切換回本機模式');
      });
    }
  }

  /* ==========================================================================
   * 1. 🎰 派對賓果 Bingo (3×3 / 4×4 大字長輩 / 5×5 經典 + 人聲唱號 + 聽牌雷達)
   * ========================================================================== */
  const BINGO_MODES = {
    3: { size: 3, maxNum: 15, targetLines: 2, freeCenter: false, label: '⚡ 3×3 速戰（1～15）' },
    4: { size: 4, maxNum: 30, targetLines: 2, freeCenter: false, label: '👵 4×4 長輩大字（1～30）' },
    5: { size: 5, maxNum: 50, targetLines: 3, freeCenter: true, label: '🎰 5×5 經典（1～50）' }
  };

  const bingoState = {
    size: 5,
    seat: 1,
    seed: Math.floor(Math.random() * 65536),
    role: 'both', // both | card
    voiceOn: true,
    autoMark: true,
    callQueue: [],
    calledIdx: 0,
    cardCells: [],
    marked: new Set(),
    wonCelebrated: false
  };

  function rebuildBingoGame(keepSeed = false) {
    const cfg = BINGO_MODES[bingoState.size];
    if (!keepSeed && !activeRooms.bingo) {
      bingoState.seed = Math.floor(Math.random() * 65536);
    }
    const baseSeed = activeRooms.bingo ? activeRooms.bingo.seed + activeRooms.bingo.round * 97 : bingoState.seed;
    const nums = Array.from({ length: cfg.maxNum }, (_, i) => i + 1);
    bingoState.callQueue = seededShuffle(nums, baseSeed, 11);
    bingoState.calledIdx = 0;
    bingoState.wonCelebrated = false;
    rebuildBingoCard();
  }

  function rebuildBingoCard() {
    const cfg = BINGO_MODES[bingoState.size];
    const baseSeed = activeRooms.bingo ? activeRooms.bingo.seed + activeRooms.bingo.round * 97 : bingoState.seed;
    const nums = Array.from({ length: cfg.maxNum }, (_, i) => i + 1);
    const picked = seededShuffle(nums, baseSeed, 100 + bingoState.seat * 31).slice(0, cfg.size * cfg.size);
    const center = Math.floor((cfg.size * cfg.size) / 2);
    bingoState.cardCells = picked.map((n, idx) => (cfg.freeCenter && idx === center ? 'FREE' : n));
    bingoState.marked = new Set();
    if (cfg.freeCenter) bingoState.marked.add(center);
    // 若已叫出號碼且啟用自動勾選，補勾起來
    if (bingoState.autoMark && bingoState.calledIdx > 0) {
      const calledSet = new Set(bingoState.callQueue.slice(0, bingoState.calledIdx));
      bingoState.cardCells.forEach((v, idx) => {
        if (calledSet.has(v)) bingoState.marked.add(idx);
      });
    }
    bingoState.wonCelebrated = false;
    renderBingoStage();
  }

  function evaluateBingoBoard() {
    const n = bingoState.size;
    const lines = [];
    for (let r = 0; r < n; r++) {
      lines.push(Array.from({ length: n }, (_, c) => r * n + c));
    }
    for (let c = 0; c < n; c++) {
      lines.push(Array.from({ length: n }, (_, r) => r * n + c));
    }
    lines.push(Array.from({ length: n }, (_, i) => i * n + i));
    lines.push(Array.from({ length: n }, (_, i) => i * n + (n - 1 - i)));

    let completeCount = 0;
    let readyCount = 0;
    const winningCells = new Set();
    for (const line of lines) {
      const hits = line.filter((idx) => bingoState.marked.has(idx)).length;
      if (hits === n) {
        completeCount++;
        line.forEach((idx) => winningCells.add(idx));
      } else if (hits === n - 1) {
        readyCount++;
      }
    }
    return { completeCount, readyCount, winningCells };
  }

  function renderBingoStage() {
    const stage = $('stage-bingo');
    if (!stage) return;
    const cfg = BINGO_MODES[bingoState.size];
    const called = bingoState.callQueue.slice(0, bingoState.calledIdx);
    const lastBall = called.length ? called[called.length - 1] : null;
    const { completeCount, readyCount, winningCells } = evaluateBingoBoard();
    const isBingo = completeCount >= cfg.targetLines;

    if (isBingo && !bingoState.wonCelebrated) {
      bingoState.wonCelebrated = true;
      soundFX.win();
      triggerConfetti(120);
      showToast(`🎉 BINGO！！已完成 ${completeCount} 條連線大獲全勝！`);
    }

    stage.innerHTML = `
      <div class="segmented segmented-lg" id="bg-size-tabs">
        <button type="button" class="${bingoState.size === 3 ? 'active' : ''}" data-bgsize="3">⚡ 3×3 速戰</button>
        <button type="button" class="${bingoState.size === 4 ? 'active' : ''}" data-bgsize="4">👵 4×4 長輩大字</button>
        <button type="button" class="${bingoState.size === 5 ? 'active' : ''}" data-bgsize="5">🎰 5×5 經典</button>
      </div>

      <div class="responsive-2col">
        <div>
          <div class="panel">
            <div class="panel-header">
              <h3>🎱 主揪叫號搖球機</h3>
              <span class="badge-pill">已叫 ${called.length} / ${cfg.maxNum} 球</span>
            </div>
            <div class="bingo-caller-hero">
              <div class="bingo-ball ${lastBall ? 'active' : ''}">${lastBall ?? '?'}</div>
              <div class="bingo-caller-info">
                <strong>${lastBall ? `最新號碼：第 ${called.length} 球【${lastBall} 號】` : '點擊下方搖出第一顆號碼球！'}</strong>
                <small>目標連成 ${cfg.targetLines} 條線大喊 BINGO！</small>
              </div>
            </div>
            <div class="mode-btn-row" style="margin-top:12px;">
              <button type="button" class="btn btn-primary btn-lg" id="btn-bg-draw" ${called.length >= cfg.maxNum ? 'disabled' : ''}>🎱 搖下一顆球</button>
              <button type="button" class="btn btn-outline" id="btn-bg-reset">🔄 重新洗球開局</button>
            </div>
            <label class="toggle-row" style="margin-top:8px;">
              <div><strong>🎙️ 中文語音唱號</strong><small>搖出號碼自動唸出來，客廳超有氣氛</small></div>
              <input type="checkbox" id="chk-bg-voice" ${bingoState.voiceOn ? 'checked' : ''} />
              <span class="toggle-switch"></span>
            </label>
            <label class="toggle-row">
              <div><strong>✨ 叫到自動幫我蓋章</strong><small>關閉則手動點格子體驗手寫樂趣</small></div>
              <input type="checkbox" id="chk-bg-auto" ${bingoState.autoMark ? 'checked' : ''} />
              <span class="toggle-switch"></span>
            </label>
            <div style="margin-top:10px;">
              <small style="color:var(--text-muted);font-weight:700;">已叫出號碼紀錄（最新在前）：</small>
              <div class="bingo-history-chips">
                ${called.length ? [...called].reverse().map((n) => `<span class="bingo-hist-ball">${n}</span>`).join('') : '<small style="color:var(--text-muted)">尚未搖球</small>'}
              </div>
            </div>
          </div>
        </div>

        <div>
          <div class="panel">
            <div class="panel-header">
              <h3>🃏 我的專屬賓果卡（座號 #${bingoState.seat}）</h3>
              <div class="mini-stepper">
                <button type="button" id="btn-bg-seat-minus">−</button>
                <span>#${bingoState.seat}</span>
                <button type="button" id="btn-bg-seat-plus">+</button>
              </div>
            </div>

            <div class="bingo-status-bar ${isBingo ? 'bingo-win' : readyCount > 0 ? 'bingo-ready' : ''}">
              ${
                isBingo
                  ? `🏆 BINGO！！已連成 <strong>${completeCount}</strong> 條線！快舉手喊賓果！`
                  : readyCount > 0
                  ? `🔥 聽牌警報！目前 ${completeCount} 條連線，共有 <strong>${readyCount}</strong> 條線只差 1 格！`
                  : `目前已完成 <strong>${completeCount} / ${cfg.targetLines}</strong> 條線（每人選不同座號就會拿到完全不同卡片！）`
              }
            </div>

            <div class="bingo-grid bingo-size-${bingoState.size}" id="bingo-card-grid">
              ${bingoState.cardCells
                .map((val, idx) => {
                  const isMarked = bingoState.marked.has(idx);
                  const isWin = winningCells.has(idx);
                  const isRecent = val === lastBall;
                  return `<button type="button" class="bingo-cell ${isMarked ? 'marked' : ''} ${isWin ? 'win-line' : ''} ${isRecent ? 'recent' : ''}" data-bgcell="${idx}">${val === 'FREE' ? '⭐<br/><small>FREE</small>' : val}</button>`;
                })
                .join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    stage.querySelectorAll('[data-bgsize]').forEach((b) => {
      b.addEventListener('click', () => {
        soundFX.click();
        bingoState.size = Number(b.dataset.bgsize);
        rebuildBingoGame(false);
      });
    });

    $('btn-bg-draw')?.addEventListener('click', () => {
      if (bingoState.calledIdx >= cfg.maxNum) return;
      const ball = bingoState.callQueue[bingoState.calledIdx++];
      soundFX.flip();
      if (bingoState.autoMark) {
        const matchIdx = bingoState.cardCells.indexOf(ball);
        if (matchIdx >= 0) {
          bingoState.marked.add(matchIdx);
          soundFX.hint();
        }
      }
      if (bingoState.voiceOn && voiceNarrator.isSupported()) {
        voiceNarrator.speak(`第 ${bingoState.calledIdx} 球，${ball} 號！`, { rate: 1.05 });
      }
      renderBingoStage();
    });

    $('btn-bg-reset')?.addEventListener('click', () => {
      soundFX.click();
      if (activeRooms.bingo) {
        activeRooms.bingo.round += 1;
        refreshBingoRoomBar();
      }
      rebuildBingoGame(false);
      showToast('🎱 已重新洗球並換發全新賓果卡！');
    });

    $('chk-bg-voice')?.addEventListener('change', (e) => { bingoState.voiceOn = e.target.checked; });
    $('chk-bg-auto')?.addEventListener('change', (e) => { bingoState.autoMark = e.target.checked; });

    $('btn-bg-seat-minus')?.addEventListener('click', () => {
      if (bingoState.seat <= 1) return;
      soundFX.click();
      bingoState.seat -= 1;
      rebuildBingoCard();
    });
    $('btn-bg-seat-plus')?.addEventListener('click', () => {
      if (bingoState.seat >= 16) return;
      soundFX.click();
      bingoState.seat += 1;
      rebuildBingoCard();
    });

    stage.querySelectorAll('[data-bgcell]').forEach((cell) => {
      cell.addEventListener('click', () => {
        const idx = Number(cell.dataset.bgcell);
        if (bingoState.cardCells[idx] === 'FREE') return;
        if (bingoState.marked.has(idx)) {
          bingoState.marked.delete(idx);
          soundFX.hideCard();
        } else {
          bingoState.marked.add(idx);
          soundFX.click();
        }
        renderBingoStage();
      });
    });
  }

  let refreshBingoRoomBar = () => {};
  function setupBingo() {
    refreshBingoRoomBar = () =>
      renderRoomBar('bingo', 'bingo-room-bar', {
        getCreateOpts: () => ({ playerCount: 6, modeOpt: bingoState.size }),
        onRoundChange: () => rebuildBingoGame(true)
      });
    refreshBingoRoomBar();
    rebuildBingoGame(false);
  }

  /* ==========================================================================
   * 2. 💰 台灣估價王（多人猜物價 ＋ 1 人盤子鑑定所滑桿挑戰）
   * ========================================================================== */
  const priceState = {
    mode: 'multi', // multi | solo
    packId: 'all',
    noOverbid: false,
    hostMode: 'hostless', // hostless | host
    hostPeeked: false,
    deck: [],
    idx: 0,
    players: [
      { name: '1 號玩家', score: 0 },
      { name: '2 號玩家', score: 0 },
      { name: '3 號玩家', score: 0 },
      { name: '4 號玩家', score: 0 }
    ],
    bids: {}, // playerIdx -> number
    activeBidIdx: 0,
    revealed: false,
    // Solo 盤子鑑定所狀態 (6 題挑戰)
    soloRound: 0,
    soloScores: [],
    soloSliderVal: 100,
    soloLastResult: null
  };

  function buildPriceDeck(seedOverride = null) {
    const filtered = priceState.packId === 'all' ? PRICE_ITEMS : PRICE_ITEMS.filter((x) => x.pack === priceState.packId);
    const base = filtered.length ? filtered : PRICE_ITEMS;
    priceState.deck = seedOverride !== null ? seededShuffle(base, seedOverride, 41) : [...base].sort(() => Math.random() - 0.5);
    priceState.idx = 0;
    resetPriceRound();
  }

  function currentPriceItem() {
    if (!priceState.deck.length) buildPriceDeck();
    return priceState.deck[priceState.idx % priceState.deck.length];
  }

  function resetPriceRound() {
    priceState.bids = {};
    priceState.activeBidIdx = 0;
    priceState.revealed = false;
    priceState.hostPeeked = false;
    const item = currentPriceItem();
    priceState.soloSliderVal = Math.round((item.min + item.max) / 2);
    priceState.soloLastResult = null;
    renderPriceStage();
  }

  function renderPriceStage() {
    const stage = $('stage-price');
    if (!stage) return;
    const item = currentPriceItem();
    const bidEntries = Object.entries(priceState.bids).map(([pi, val]) => {
      const p = priceState.players[Number(pi)];
      const diff = val - item.price;
      const busted = priceState.noOverbid && diff > 0;
      return { pi: Number(pi), name: p?.name || `${Number(pi) + 1} 號`, val, diff, absDiff: Math.abs(diff), busted };
    });

    // 揭曉時從「最離譜盤子價」排到「最精準估價王」
    const sortedForReveal = [...bidEntries].sort((a, b) => {
      if (a.busted !== b.busted) return a.busted ? -1 : 1;
      return b.absDiff - a.absDiff;
    });

    const soloDone = priceState.mode === 'solo' && priceState.soloRound >= 6;
    const soloAvg = priceState.soloScores.length
      ? Math.round(priceState.soloScores.reduce((s, x) => s + x, 0) / priceState.soloScores.length)
      : 0;
    const soloTitle =
      soloAvg >= 88 ? '👑 市場精算之神（老闆看到你會怕！）'
      : soloAvg >= 72 ? '👍 精明台灣人（絕不當盤子）'
      : soloAvg >= 50 ? '💸 微盤子體質（偶爾被當凱子）'
      : '🍽️ 頂級黃金大盤子（商家最愛 VIP！）';

    stage.innerHTML = `
      <div class="segmented segmented-lg" id="pr-mode-tabs">
        <button type="button" class="${priceState.mode === 'multi' ? 'active' : ''}" data-prmode="multi">👥 多人估價大賽</button>
        <button type="button" class="${priceState.mode === 'solo' ? 'active' : ''}" data-prmode="solo">🍽️ 1 人盤子鑑定所（6題）</button>
      </div>

      <div class="responsive-2col">
        <div class="panel">
          <div class="music-round-top">
            <span class="badge-pill">${escapeHtml(item.packLabel)}</span>
            <span class="badge-pill">${priceState.mode === 'solo' ? `鑑定進度 ${Math.min(6, priceState.soloRound + (priceState.soloLastResult ? 0 : 1))} / 6 題` : `第 ${priceState.idx + 1} / ${priceState.deck.length} 題`}</span>
            ${priceState.noOverbid ? '<span class="badge-pill" style="color:var(--danger);">🚫 不能超過實價</span>' : ''}
          </div>

          ${
            soloDone
              ? `
            <div class="result-hero" style="margin:12px 0;">
              <div class="result-trophy">🍽️</div>
              <h3 class="result-title">物價精準度：${soloAvg} 分</h3>
              <p class="result-reason">${soloTitle}</p>
              <button type="button" class="btn btn-primary btn-lg" id="btn-pr-solo-restart" style="margin-top:12px;">🔁 再測一次盤子指數</button>
            </div>`
              : `
            <div class="price-item-stage">
              <div class="price-item-emoji">${item.emoji}</div>
              <h3 class="price-item-name">${escapeHtml(item.name)}</h3>
              <small>請估計大約價格（單位：${escapeHtml(item.unit)}，參考區間 NT\$${item.min} ～ NT\$${item.max}）</small>
            </div>

            ${
              priceState.mode === 'solo'
                ? `
              <div class="price-slider-box">
                <div class="price-slider-readout">我的估價：<strong>NT\$<span id="pr-solo-val">${priceState.soloSliderVal}</span></strong></div>
                <input type="range" id="pr-solo-slider" min="${item.min}" max="${item.max}" value="${priceState.soloSliderVal}" ${priceState.soloLastResult ? 'disabled' : ''} />
                ${
                  priceState.soloLastResult
                    ? `<div class="emoji-reveal-card" style="margin-top:12px;">
                        <span class="badge-pill">🏷️ 真實參考價</span>
                        <div class="emoji-reveal-answer">NT\$${item.price}</div>
                        <p class="emoji-reveal-explain">${escapeHtml(priceState.soloLastResult.msg)}<br/>${escapeHtml(item.note)}</p>
                      </div>
                      <button type="button" class="btn btn-primary btn-lg btn-block" id="btn-pr-solo-next" style="margin-top:10px;">
                        ${priceState.soloRound >= 6 ? '🏆 查看盤子鑑定總成績' : '下一題 ⏭️'}
                      </button>`
                    : `<button type="button" class="btn btn-primary btn-lg btn-block" id="btn-pr-solo-submit" style="margin-top:10px;">🔨 落槌估價！</button>`
                }
              </div>`
                : `
              ${
                priceState.hostMode === 'host'
                  ? `<div class="host-secret-card" style="margin-bottom:10px;">
                      <div class="panel-header" style="margin-bottom:4px;">
                        <strong>👑 真人主持參考價</strong>
                        <button type="button" class="chip-btn" id="btn-pr-host-peek">👁️ 顯示／隱藏</button>
                      </div>
                      <div class="host-secret-body">${priceState.hostPeeked ? `🏷️ 真實參考價：<strong>NT\$${item.price}</strong>（${escapeHtml(item.note)}）` : '🔒 已隱藏參考價（主持人偷看用）'}</div>
                    </div>`
                  : ''
              }

              ${
                !priceState.revealed
                  ? `<div class="panel" style="margin-bottom:10px;background:var(--surface-soft);">
                      <div class="panel-header" style="margin-bottom:8px;">
                        <strong>💸 目前出價：${escapeHtml(priceState.players[priceState.activeBidIdx]?.name || '1 號')}</strong>
                        <span class="badge-pill">已秘密出價 ${bidEntries.length} / ${priceState.players.length} 人</span>
                      </div>
                      <form class="music-guess-form" id="form-pr-bid">
                        <input type="number" id="input-pr-bid" class="action-input" inputmode="numeric" placeholder="輸入估價（例如 ${Math.round((item.min + item.max) / 2)}）" required />
                        <button type="submit" class="btn btn-primary">🔒 鎖定出價</button>
                      </form>
                      <div class="chip-wrap" style="margin-top:8px;">
                        ${priceState.players
                          .map(
                            (p, i) => `<button type="button" class="age-chip ${i === priceState.activeBidIdx ? 'active' : ''}" data-prpick="${i}">${priceState.bids[i] !== undefined ? '✅ ' : ''}${escapeHtml(p.name)}</button>`
                          )
                          .join('')}
                      </div>
                    </div>
                    <div class="mode-btn-row">
                      <button type="button" class="btn btn-accent btn-lg" id="btn-pr-reveal">🔨 全部估完！揭曉真實價格</button>
                      <button type="button" class="btn btn-outline" id="btn-pr-next">換下一題 ⏭️</button>
                    </div>`
                  : `<div class="emoji-reveal-card">
                      <span class="badge-pill">🏷️ 真實參考價格</span>
                      <div class="emoji-reveal-answer">NT\$${item.price}</div>
                      <p class="emoji-reveal-explain">${escapeHtml(item.note)}</p>
                    </div>
                    <div class="mini-log-list" style="margin-top:10px;">
                      ${
                        sortedForReveal.length
                          ? sortedForReveal
                              .map((b, idx) => {
                                const isBest = idx === sortedForReveal.length - 1 && !b.busted;
                                return `<div class="mini-log-item" style="${isBest ? 'border:2px solid var(--success);' : ''}">
                                  <span>${isBest ? '👑 ' : b.busted ? '💥 ' : '😅 '}<strong>${escapeHtml(b.name)}</strong> 估 NT\$${b.val}</span>
                                  <span>${b.busted ? '超過爆掉 0分' : `差 ${b.absDiff} 元${isBest ? '（估價王 +2分）' : ''}`}</span>
                                </div>`;
                              })
                              .join('')
                          : '<small>本題未輸入玩家估價，直接公布真實價格！</small>'
                      }
                    </div>
                    <button type="button" class="btn btn-primary btn-lg btn-block" id="btn-pr-next" style="margin-top:12px;">下一題 ⏭️</button>`
              }`
            }`
          }
        </div>

        <div>
          <div class="panel">
            <div class="panel-header"><h3>🗂️ 台灣物價主題包＆規則</h3></div>
            <div class="chip-wrap" style="margin-bottom:10px;">
              ${PRICE_PACKS.map((p) => `<button type="button" class="age-chip ${p.id === priceState.packId ? 'active' : ''}" data-prpack="${p.id}">${p.label}</button>`).join('')}
            </div>
            <label class="toggle-row">
              <div><strong>🚫 不能超過實價規則</strong><small>猜得比真實價格多 1 元就直接爆掉變 0 分！</small></div>
              <input type="checkbox" id="chk-pr-overbid" ${priceState.noOverbid ? 'checked' : ''} />
              <span class="toggle-switch"></span>
            </label>
            <div class="setting-row">
              <div><strong>🤖 主持模式</strong><small>電腦主持主揪一起猜</small></div>
              <div class="segmented" id="pr-host-tabs">
                <button type="button" class="${priceState.hostMode === 'hostless' ? 'active' : ''}" data-prhost="hostless">🤖 電腦</button>
                <button type="button" class="${priceState.hostMode === 'host' ? 'active' : ''}" data-prhost="host">👑 真人</button>
              </div>
            </div>
          </div>

          <div class="panel">
            <div class="panel-header">
              <h3>🏆 多人估價王積分板</h3>
              <div class="mini-stepper">
                <button type="button" id="btn-pr-p-minus">−</button>
                <span>${priceState.players.length}</span>
                <button type="button" id="btn-pr-p-plus">+</button>
              </div>
            </div>
            <div class="scoreboard-grid">
              ${priceState.players
                .map(
                  (p, i) => `
                <div class="score-team-card">
                  <input type="text" value="${escapeHtml(p.name)}" data-prname="${i}" maxlength="10" />
                  <div class="score-team-bottom"><span class="score-val">${p.score} 分</span></div>
                </div>`
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    stage.querySelectorAll('[data-prmode]').forEach((b) => {
      b.addEventListener('click', () => {
        soundFX.click();
        priceState.mode = b.dataset.prmode;
        priceState.soloRound = 0;
        priceState.soloScores = [];
        resetPriceRound();
      });
    });

    stage.querySelectorAll('[data-prpack]').forEach((b) => {
      b.addEventListener('click', () => {
        soundFX.click();
        priceState.packId = b.dataset.prpack;
        buildPriceDeck(activeRooms.price ? activeRooms.price.seed : null);
      });
    });

    $('chk-pr-overbid')?.addEventListener('change', (e) => {
      soundFX.click();
      priceState.noOverbid = e.target.checked;
      renderPriceStage();
    });

    stage.querySelectorAll('[data-prhost]').forEach((b) => {
      b.addEventListener('click', () => {
        soundFX.click();
        priceState.hostMode = b.dataset.prhost;
        priceState.hostPeeked = false;
        renderPriceStage();
      });
    });

    $('btn-pr-host-peek')?.addEventListener('click', () => {
      soundFX.flip();
      priceState.hostPeeked = !priceState.hostPeeked;
      renderPriceStage();
    });

    stage.querySelectorAll('[data-prpick]').forEach((b) => {
      b.addEventListener('click', () => {
        soundFX.click();
        priceState.activeBidIdx = Number(b.dataset.prpick);
        renderPriceStage();
      });
    });

    $('form-pr-bid')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = parseInt($('input-pr-bid').value, 10);
      if (Number.isNaN(val) || val < 0) return;
      priceState.bids[priceState.activeBidIdx] = val;
      soundFX.click();
      // 自動跳到下一位還沒出價的玩家
      const nextPending = priceState.players.findIndex((_, i) => priceState.bids[i] === undefined);
      if (nextPending >= 0) priceState.activeBidIdx = nextPending;
      renderPriceStage();
    });

    $('btn-pr-reveal')?.addEventListener('click', () => {
      priceState.revealed = true;
      const validBids = Object.entries(priceState.bids)
        .map(([pi, val]) => ({ pi: Number(pi), diff: val - item.price, absDiff: Math.abs(val - item.price), busted: priceState.noOverbid && val > item.price }))
        .filter((b) => !b.busted)
        .sort((a, b) => a.absDiff - b.absDiff);
      if (validBids.length) {
        const bestDiff = validBids[0].absDiff;
        validBids.filter((b) => b.absDiff === bestDiff).forEach((w) => {
          priceState.players[w.pi].score += 2;
        });
        soundFX.win();
        triggerConfetti(70);
      } else {
        soundFX.boom();
      }
      renderPriceStage();
    });

    $('btn-pr-next')?.addEventListener('click', () => {
      soundFX.click();
      priceState.idx = (priceState.idx + 1) % priceState.deck.length;
      if (activeRooms.price) {
        activeRooms.price.round = priceState.idx + 1;
        refreshPriceRoomBar();
      }
      resetPriceRound();
    });

    // Solo 盤子鑑定所事件
    $('pr-solo-slider')?.addEventListener('input', (e) => {
      priceState.soloSliderVal = Number(e.target.value);
      const out = $('pr-solo-val');
      if (out) out.textContent = String(priceState.soloSliderVal);
    });

    $('btn-pr-solo-submit')?.addEventListener('click', () => {
      const guess = priceState.soloSliderVal;
      const busted = priceState.noOverbid && guess > item.price;
      const errRatio = Math.abs(guess - item.price) / Math.max(item.price, 10);
      const score = busted ? 0 : Math.max(0, Math.round(100 * (1 - Math.min(1, errRatio))));
      priceState.soloScores.push(score);
      priceState.soloRound += 1;
      priceState.soloLastResult = {
        score,
        msg: busted ? `💥 超過實價直接爆掉 0 分！（你猜 NT\$${guess}）` : `你猜 NT\$${guess}，精準度拿到 ${score} 分！`
      };
      if (score >= 80) { soundFX.win(); triggerConfetti(50); }
      else if (busted) soundFX.boom();
      else soundFX.hint();
      renderPriceStage();
    });

    $('btn-pr-solo-next')?.addEventListener('click', () => {
      soundFX.click();
      priceState.idx = (priceState.idx + 1) % priceState.deck.length;
      if (priceState.soloRound >= 6) {
        soundFX.win();
        triggerConfetti(90);
        renderPriceStage();
      } else {
        resetPriceRound();
      }
    });

    $('btn-pr-solo-restart')?.addEventListener('click', () => {
      soundFX.click();
      priceState.soloRound = 0;
      priceState.soloScores = [];
      buildPriceDeck();
    });

    $('btn-pr-p-minus')?.addEventListener('click', () => {
      if (priceState.players.length <= 2) return;
      soundFX.click();
      priceState.players.pop();
      if (priceState.activeBidIdx >= priceState.players.length) priceState.activeBidIdx = 0;
      renderPriceStage();
    });
    $('btn-pr-p-plus')?.addEventListener('click', () => {
      if (priceState.players.length >= 16) return;
      soundFX.click();
      priceState.players.push({ name: `${priceState.players.length + 1} 號玩家`, score: 0 });
      renderPriceStage();
    });
    stage.querySelectorAll('[data-prname]').forEach((inp) => {
      inp.addEventListener('input', () => { priceState.players[Number(inp.dataset.prname)].name = inp.value; });
    });
  }

  let refreshPriceRoomBar = () => {};
  function setupPrice() {
    refreshPriceRoomBar = () =>
      renderRoomBar('price', 'price-room-bar', {
        getCreateOpts: () => ({ playerCount: priceState.players.length, modeOpt: PRICE_PACKS.findIndex((p) => p.id === priceState.packId) }),
        onRoundChange: (r) => { priceState.idx = (r.round - 1) % Math.max(1, priceState.deck.length); resetPriceRound(); }
      });
    refreshPriceRoomBar();
    buildPriceDeck();
  }

  /* ==========================================================================
   * 3. 🎲 台灣十八啦＋吹牛骰
   * ========================================================================== */
  const DICE_FACES = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

  function evalSybala(dice) {
    const counts = {};
    dice.forEach((d) => { counts[d] = (counts[d] || 0) + 1; });
    const entries = Object.entries(counts).map(([k, v]) => [Number(k), v]).sort((a, b) => b[1] - a[1] || b[0] - a[0]);
    if (entries[0][1] === 4) {
      return { rank: 100 + entries[0][0], label: `🔥 一色通殺（四個 ${entries[0][0]}）！`, reroll: false };
    }
    if (entries[0][1] === 3) {
      return { rank: 0, label: '😅 三顆同點無效，再重擲！', reroll: true };
    }
    if (entries[0][1] === 2 && entries[1][1] === 2) {
      const top = Math.max(entries[0][0], entries[1][0]) * 2;
      return { rank: top, label: top === 12 ? '👑 十八啦！！（12 點最大）' : `✨ 兩對取大：${top} 點`, reroll: false };
    }
    if (entries[0][1] === 2) {
      const sum = entries[1][0] + entries[2][0];
      if (sum === 12) return { rank: 12, label: '👑 十八啦！！（12 點最大）', reroll: false };
      if (sum === 3) return { rank: 3, label: '💀 BG！！（3 點最小悲劇）', reroll: false };
      return { rank: sum, label: `🎲 有效點數：${sum} 點`, reroll: false };
    }
    return { rank: 0, label: '😅 四顆皆不同（無點），重擲！', reroll: true };
  }

  const diceState = {
    mode: 'sybala', // sybala | liar
    playerCount: 4,
    players: [
      { name: '1 號', sausages: 10, lastDice: null, lastEval: null },
      { name: '2 號', sausages: 10, lastDice: null, lastEval: null },
      { name: '3 號', sausages: 10, lastDice: null, lastEval: null },
      { name: '4 號', sausages: 10, lastDice: null, lastEval: null }
    ],
    activeIdx: 0,
    wager: 2,
    // 吹牛骰
    liarSeed: Math.floor(Math.random() * 65536),
    liarSeat: 1,
    liarHands: [], // array of 5-dice arrays
    liarPeeked: false,
    liarRevealedAll: false,
    liarBidQty: 3,
    liarBidFace: 4,
    liarZhai: false
  };

  function rollLiarHands(seedOverride = null) {
    const base = seedOverride !== null ? seedOverride : Math.floor(Math.random() * 65536);
    diceState.liarSeed = base;
    diceState.liarHands = Array.from({ length: diceState.playerCount }, (_, pIdx) => {
      const pool = [];
      for (let k = 0; k < 5; k++) {
        const s = seededShuffle([1, 2, 3, 4, 5, 6], base, (pIdx + 1) * 19 + k * 7);
        pool.push(s[0]);
      }
      return pool.sort((a, b) => a - b);
    });
    diceState.liarPeeked = false;
    diceState.liarRevealedAll = false;
    renderDiceStage();
  }

  function renderDiceStage() {
    const stage = $('stage-dice');
    if (!stage) return;
    while (diceState.players.length < diceState.playerCount) {
      diceState.players.push({ name: `${diceState.players.length + 1} 號`, sausages: 10, lastDice: null, lastEval: null });
    }
    const activeP = diceState.players[diceState.activeIdx % diceState.playerCount];
    const myHand = diceState.liarHands[diceState.liarSeat - 1] || [1, 2, 3, 4, 5];

    // 吹牛骰開牌統計
    let totalMatching = 0;
    if (diceState.liarRevealedAll) {
      diceState.liarHands.slice(0, diceState.playerCount).forEach((h) => {
        h.forEach((d) => {
          if (d === diceState.liarBidFace || (!diceState.liarZhai && d === 1)) totalMatching++;
        });
      });
    }

    stage.innerHTML = `
      <div class="segmented segmented-lg" id="dc-mode-tabs">
        <button type="button" class="${diceState.mode === 'sybala' ? 'active' : ''}" data-dcmode="sybala">🌭 台灣十八啦（4 骰香腸攤）</button>
        <button type="button" class="${diceState.mode === 'liar' ? 'active' : ''}" data-dcmode="liar">🥤 吹牛骰（5 骰蓋杯心理戰）</button>
      </div>

      ${
        diceState.mode === 'sybala'
          ? `
        <div class="responsive-2col">
          <div class="panel">
            <div class="panel-header">
              <h3>🥣 香腸攤大碗公</h3>
              <span class="badge-pill">目前下注：${'🌭'.repeat(diceState.wager)} (${diceState.wager} 根)</span>
            </div>
            <div class="setting-row" style="padding-top:0;">
              <div><strong>🌭 本輪下注香腸數</strong></div>
              <div class="segmented" id="dc-wager-pick">
                <button type="button" class="${diceState.wager === 1 ? 'active' : ''}" data-wager="1">1 根</button>
                <button type="button" class="${diceState.wager === 2 ? 'active' : ''}" data-wager="2">2 根</button>
                <button type="button" class="${diceState.wager === 3 ? 'active' : ''}" data-wager="3">3 根</button>
              </div>
            </div>
            <div class="dice-bowl">
              <div class="dice-turn-label">輪到 <strong>${escapeHtml(activeP.name)}</strong> 喊聲開擲！</div>
              <div class="dice-row" id="sybala-dice-row">
                ${(activeP.lastDice || [6, 6, 3, 3]).map((d) => `<span class="die-cube">${DICE_FACES[d]}</span>`).join('')}
              </div>
              <div class="dice-eval-pill">${activeP.lastEval ? activeP.lastEval.label : '點下方大按鈕擲進碗公喊「十八啦！」'}</div>
            </div>
            <div class="mode-btn-row" style="margin-top:12px;">
              <button type="button" class="btn btn-primary btn-lg" id="btn-sybala-roll">🎲 擲出 4 顆骰！</button>
              <button type="button" class="btn btn-accent btn-lg" id="btn-sybala-settle">🌭 結算本輪香腸</button>
            </div>
          </div>

          <div class="panel">
            <div class="panel-header">
              <h3>👥 玩家點數＆香腸庫存</h3>
              <div class="mini-stepper">
                <button type="button" id="btn-dc-p-minus">−</button>
                <span>${diceState.playerCount}</span>
                <button type="button" id="btn-dc-p-plus">+</button>
              </div>
            </div>
            <div class="result-roster">
              ${diceState.players.slice(0, diceState.playerCount).map((p, i) => `
                <div class="roster-row" style="${i === diceState.activeIdx % diceState.playerCount ? 'border:2px solid var(--primary);' : ''}; cursor:pointer;" data-dcpick="${i}">
                  <span><strong>${escapeHtml(p.name)}</strong>（🌭 ${p.sausages} 根）</span>
                  <span>${p.lastDice ? `${p.lastDice.map((d) => DICE_FACES[d]).join('')} ${p.lastEval?.rank ? `(${p.lastEval.rank > 100 ? '一色' : p.lastEval.rank + '點'})` : '重擲'}` : '待擲'}</span>
                </div>
              `).join('')}
            </div>
            <button type="button" class="btn btn-outline btn-block" id="btn-sybala-clear" style="margin-top:10px;">🔄 清空本輪點數再戰</button>
          </div>
        </div>`
          : `
        <div class="responsive-2col">
          <div class="panel">
            <div class="panel-header">
              <h3>🥤 我的秘密骰盅（座號 #${diceState.liarSeat}）</h3>
              <div class="mini-stepper">
                <button type="button" id="btn-liar-seat-minus">−</button>
                <span>#${diceState.liarSeat}</span>
                <button type="button" id="btn-liar-seat-plus">+</button>
              </div>
            </div>

            <div class="dice-bowl ${diceState.liarPeeked || diceState.liarRevealedAll ? '' : 'covered'}">
              ${
                diceState.liarPeeked || diceState.liarRevealedAll
                  ? `<div class="dice-row">${myHand.map((d) => `<span class="die-cube">${DICE_FACES[d]}</span>`).join('')}</div>
                     <small>這就是 ${diceState.liarSeat} 號的 5 顆秘密骰子！看完趕快蓋杯防偷瞄！</small>`
                  : `<div style="font-size:3.2rem;">🥤</div>
                     <strong>骰盅已緊緊蓋住！</strong>
                     <small>輪到你時按下方「掀蓋偷看」，看完再按蓋回！</small>`
              }
            </div>

            <div class="mode-btn-row" style="margin-top:12px;">
              <button type="button" class="btn btn-primary btn-lg" id="btn-liar-peek">${diceState.liarPeeked ? '🙈 蓋回骰盅' : '👀 掀蓋偷看我的 5 骰'}</button>
              <button type="button" class="btn btn-outline" id="btn-liar-reroll">🎲 全員重搖新一局</button>
            </div>
          </div>

          <div class="panel">
            <div class="panel-header">
              <h3>📣 目前全場喊價紀錄</h3>
              <div class="mini-stepper">
                <button type="button" id="btn-dc-p-minus">−</button>
                <span>${diceState.playerCount}人</span>
                <button type="button" id="btn-dc-p-plus">+</button>
              </div>
            </div>

            <div class="setting-row" style="padding-top:0;">
              <div><strong>喊出數量（全場至少幾個）</strong></div>
              <div class="mini-stepper">
                <button type="button" id="btn-bid-q-minus">−</button>
                <span>${diceState.liarBidQty} 個</span>
                <button type="button" id="btn-bid-q-plus">+</button>
              </div>
            </div>
            <div class="setting-row">
              <div><strong>喊出點數</strong></div>
              <div class="chip-wrap">
                ${[1, 2, 3, 4, 5, 6].map((f) => `<button type="button" class="age-chip ${diceState.liarBidFace === f ? 'active' : ''}" data-bface="${f}">${DICE_FACES[f]} ${f}點</button>`).join('')}
              </div>
            </div>
            <label class="toggle-row">
              <div><strong>🔥 喊「齋」（1 點不當萬用，輸贏加倍！）</strong></div>
              <input type="checkbox" id="chk-liar-zhai" ${diceState.liarZhai ? 'checked' : ''} />
              <span class="toggle-switch"></span>
            </label>

            <button type="button" class="btn btn-danger btn-lg btn-block" id="btn-liar-open" style="margin-top:12px;">
              💥 開！！全場掀蓋驗骰（檢驗 ${diceState.liarBidQty} 個 ${diceState.liarBidFace} 點${diceState.liarZhai ? '・齋' : '・1萬用'}）
            </button>

            ${
              diceState.liarRevealedAll
                ? `<div class="emoji-reveal-card" style="margin-top:12px;">
                    <span class="badge-pill">🎲 全場開杯總結算</span>
                    <div class="emoji-reveal-answer">${totalMatching >= diceState.liarBidQty ? '✅ 喊價成立！開牌的人輸！' : '💥 抓包唬爛！喊價的人輸！'}</div>
                    <p class="emoji-reveal-explain">全場共有 <strong>${totalMatching} 顆</strong> 符合「${diceState.liarBidFace} 點${diceState.liarZhai ? '（齋）' : '（含萬用 1 點）'}」，喊價為 ${diceState.liarBidQty} 顆！</p>
                  </div>
                  <div class="result-roster" style="margin-top:10px;">
                    ${diceState.liarHands.slice(0, diceState.playerCount).map((h, idx) => `<div class="roster-row"><span>${idx + 1} 號玩家</span><span style="font-size:1.3rem;">${h.map((d) => DICE_FACES[d]).join(' ')}</span></div>`).join('')}
                  </div>`
                : ''
            }
          </div>
        </div>`
      }
    `;

    stage.querySelectorAll('[data-dcmode]').forEach((b) => {
      b.addEventListener('click', () => { soundFX.click(); diceState.mode = b.dataset.dcmode; renderDiceStage(); });
    });
    stage.querySelectorAll('[data-wager]').forEach((b) => {
      b.addEventListener('click', () => { soundFX.click(); diceState.wager = Number(b.dataset.wager); renderDiceStage(); });
    });
    stage.querySelectorAll('[data-dcpick]').forEach((row) => {
      row.addEventListener('click', () => { soundFX.click(); diceState.activeIdx = Number(row.dataset.dcpick); renderDiceStage(); });
    });

    $('btn-sybala-roll')?.addEventListener('click', () => {
      soundFX.flip();
      const roll = Array.from({ length: 4 }, () => Math.floor(Math.random() * 6) + 1);
      const ev = evalSybala(roll);
      activeP.lastDice = roll;
      activeP.lastEval = ev;
      if (ev.rank >= 12) { soundFX.win(); triggerConfetti(60); }
      else if (ev.rank === 3) soundFX.boom();
      if (!ev.reroll) {
        diceState.activeIdx = (diceState.activeIdx + 1) % diceState.playerCount;
      }
      renderDiceStage();
    });

    $('btn-sybala-settle')?.addEventListener('click', () => {
      const active = diceState.players.slice(0, diceState.playerCount).filter((p) => p.lastEval && !p.lastEval.reroll);
      if (active.length < 2) {
        showToast('至少要 2 位玩家擲出有效點數才能結算香腸喔！');
        return;
      }
      const maxR = Math.max(...active.map((p) => p.lastEval.rank));
      const minR = Math.min(...active.map((p) => p.lastEval.rank));
      if (maxR === minR) {
        showToast('🤝 全員同點平手！本輪香腸不增減！');
        return;
      }
      const winners = active.filter((p) => p.lastEval.rank === maxR);
      const losers = active.filter((p) => p.lastEval.rank === minR);
      losers.forEach((l) => { l.sausages = Math.max(0, l.sausages - diceState.wager); });
      winners.forEach((w) => { w.sausages += diceState.wager; });
      soundFX.win();
      triggerConfetti(70);
      showToast(`🌭 結算完成！${winners.map((w) => w.name).join('、')} 贏走 ${diceState.wager} 根香腸！`);
      diceState.players.forEach((p) => { p.lastDice = null; p.lastEval = null; });
      diceState.activeIdx = 0;
      renderDiceStage();
    });

    $('btn-sybala-clear')?.addEventListener('click', () => {
      soundFX.click();
      diceState.players.forEach((p) => { p.lastDice = null; p.lastEval = null; });
      diceState.activeIdx = 0;
      renderDiceStage();
    });

    $('btn-dc-p-minus')?.addEventListener('click', () => {
      if (diceState.playerCount <= 2) return;
      soundFX.click();
      diceState.playerCount -= 1;
      if (diceState.liarSeat > diceState.playerCount) diceState.liarSeat = diceState.playerCount;
      rollLiarHands(activeRooms.dice ? activeRooms.dice.seed + activeRooms.dice.round * 37 : null);
    });
    $('btn-dc-p-plus')?.addEventListener('click', () => {
      if (diceState.playerCount >= 10) return;
      soundFX.click();
      diceState.playerCount += 1;
      rollLiarHands(activeRooms.dice ? activeRooms.dice.seed + activeRooms.dice.round * 37 : null);
    });

    // 吹牛骰控制
    $('btn-liar-seat-minus')?.addEventListener('click', () => {
      if (diceState.liarSeat <= 1) return;
      soundFX.click();
      diceState.liarSeat -= 1;
      diceState.liarPeeked = false;
      renderDiceStage();
    });
    $('btn-liar-seat-plus')?.addEventListener('click', () => {
      if (diceState.liarSeat >= diceState.playerCount) return;
      soundFX.click();
      diceState.liarSeat += 1;
      diceState.liarPeeked = false;
      renderDiceStage();
    });
    $('btn-liar-peek')?.addEventListener('click', () => {
      diceState.liarPeeked = !diceState.liarPeeked;
      if (diceState.liarPeeked) soundFX.flip(); else soundFX.hideCard();
      renderDiceStage();
    });
    $('btn-liar-reroll')?.addEventListener('click', () => {
      soundFX.flip();
      if (activeRooms.dice) {
        activeRooms.dice.round += 1;
        refreshDiceRoomBar();
        rollLiarHands(activeRooms.dice.seed + activeRooms.dice.round * 37);
      } else {
        rollLiarHands();
      }
      showToast('🎲 已全員重新搖骰蓋杯！');
    });
    $('btn-bid-q-minus')?.addEventListener('click', () => {
      if (diceState.liarBidQty <= 1) return;
      soundFX.click();
      diceState.liarBidQty -= 1;
      renderDiceStage();
    });
    $('btn-bid-q-plus')?.addEventListener('click', () => {
      if (diceState.liarBidQty >= diceState.playerCount * 5) return;
      soundFX.click();
      diceState.liarBidQty += 1;
      renderDiceStage();
    });
    stage.querySelectorAll('[data-bface]').forEach((b) => {
      b.addEventListener('click', () => {
        soundFX.click();
        diceState.liarBidFace = Number(b.dataset.bface);
        renderDiceStage();
      });
    });
    $('chk-liar-zhai')?.addEventListener('change', (e) => {
      diceState.liarZhai = e.target.checked;
      renderDiceStage();
    });
    $('btn-liar-open')?.addEventListener('click', () => {
      diceState.liarRevealedAll = true;
      soundFX.boom();
      triggerConfetti(50);
      renderDiceStage();
    });
  }

  let refreshDiceRoomBar = () => {};
  function setupDice() {
    refreshDiceRoomBar = () =>
      renderRoomBar('dice', 'dice-room-bar', {
        getCreateOpts: () => ({ playerCount: diceState.playerCount, modeOpt: diceState.mode === 'sybala' ? 0 : 1 }),
        onRoundChange: (r) => rollLiarHands(r.seed + r.round * 37)
      });
    refreshDiceRoomBar();
    rollLiarHands();
  }

  /* ==========================================================================
   * 4. 🏃 支援前線（限時翻包包尋寶）
   * ========================================================================== */
  const supplyState = {
    packId: 'classic',
    idx: 0,
    customItems: [],
    timerDur: 45,
    secondsLeft: 45,
    timerId: null,
    teams: [
      { name: '🔴 紅隊', score: 0 },
      { name: '🔵 藍隊', score: 0 }
    ]
  };

  function stopSupplyTimer() {
    if (supplyState.timerId) {
      clearInterval(supplyState.timerId);
      supplyState.timerId = null;
    }
  }

  function getSupplyPool() {
    const p = SUPPLY_PACKS.find((x) => x.id === supplyState.packId) || SUPPLY_PACKS[0];
    const combined = [...supplyState.customItems, ...p.items];
    return activeRooms.supply ? seededShuffle(combined, activeRooms.supply.seed, 23) : combined;
  }

  function renderSupplyStage() {
    const stage = $('stage-supply');
    if (!stage) return;
    const pool = getSupplyPool();
    const curTask = pool[supplyState.idx % pool.length];

    stage.innerHTML = `
      <div class="responsive-2col">
        <div class="panel">
          <div class="chip-wrap" style="margin-bottom:12px;">
            ${SUPPLY_PACKS.map((p) => `<button type="button" class="age-chip ${p.id === supplyState.packId ? 'active' : ''}" data-sppack="${p.id}">${p.label}</button>`).join('')}
          </div>
          <div class="sync-prompt-box">
            <span class="badge-pill">🏃 支援前線任務 #${(supplyState.idx % pool.length) + 1}</span>
            <h3 class="sync-topic-text" style="font-size:1.45rem;">${escapeHtml(curTask)}</h3>
            <p class="sync-topic-tip">限時翻包包、找身上物品！先湊齊的隊伍大喊「拿到了！」舉高驗貨！</p>
          </div>
          <div class="big-countdown-wrap">
            <div class="big-countdown-num ${supplyState.secondsLeft <= 5 && supplyState.timerId ? 'urgent' : ''}" id="sp-timer-num">${supplyState.secondsLeft}</div>
            <div class="sync-timer-actions">
              <button type="button" class="btn btn-primary btn-lg" id="btn-sp-start">${supplyState.timerId ? '⏹️ 停止倒數' : `⏱️ 開始 ${supplyState.timerDur} 秒衝刺！`}</button>
              <button type="button" class="btn btn-outline btn-lg" id="btn-sp-next">🎲 換下一題</button>
            </div>
          </div>
          <div class="setting-row" style="margin-top:8px;">
            <div><strong>⏱️ 尋寶限時</strong></div>
            <div class="segmented">
              ${[20, 30, 45, 60].map((s) => `<button type="button" class="${supplyState.timerDur === s ? 'active' : ''}" data-spdur="${s}">${s}秒</button>`).join('')}
            </div>
          </div>
        </div>

        <div>
          <div class="panel">
            <div class="panel-header">
              <h3>🏆 隊伍奪寶積分板</h3>
              <div class="mini-stepper">
                <button type="button" id="btn-sp-t-minus">−</button>
                <span>${supplyState.teams.length} 隊</span>
                <button type="button" id="btn-sp-t-plus">+</button>
              </div>
            </div>
            <div class="scoreboard-grid">
              ${supplyState.teams
                .map(
                  (t, i) => `
                <div class="score-team-card">
                  <input type="text" value="${escapeHtml(t.name)}" data-spname="${i}" maxlength="10" />
                  <div class="score-team-bottom">
                    <span class="score-val">${t.score} 分</span>
                    <div style="display:flex;gap:4px;">
                      <button type="button" class="btn btn-sm btn-primary" data-spadd="${i}" data-pts="1">+1</button>
                      <button type="button" class="btn btn-sm btn-accent" data-spadd="${i}" data-pts="2">+2</button>
                    </div>
                  </div>
                </div>`
                )
                .join('')}
            </div>
            <form class="inline-add-form" id="form-sp-custom" style="margin-top:12px;">
              <input type="text" id="input-sp-custom" placeholder="✨ 自訂尋寶題（如：一張發票尾數是 8）" maxlength="36" />
              <button type="submit" class="btn btn-sm btn-accent">＋出這題</button>
            </form>
          </div>
        </div>
      </div>
    `;

    stage.querySelectorAll('[data-sppack]').forEach((b) => {
      b.addEventListener('click', () => {
        soundFX.click();
        stopSupplyTimer();
        supplyState.packId = b.dataset.sppack;
        supplyState.idx = 0;
        supplyState.secondsLeft = supplyState.timerDur;
        renderSupplyStage();
      });
    });

    stage.querySelectorAll('[data-spdur]').forEach((b) => {
      b.addEventListener('click', () => {
        soundFX.click();
        stopSupplyTimer();
        supplyState.timerDur = Number(b.dataset.spdur);
        supplyState.secondsLeft = supplyState.timerDur;
        renderSupplyStage();
      });
    });

    $('btn-sp-start')?.addEventListener('click', () => {
      soundFX.unlock();
      if (supplyState.timerId) {
        stopSupplyTimer();
        renderSupplyStage();
        return;
      }
      if (supplyState.secondsLeft <= 0) supplyState.secondsLeft = supplyState.timerDur;
      soundFX.countdownPulse(supplyState.secondsLeft);
      supplyState.timerId = setInterval(() => {
        supplyState.secondsLeft -= 1;
        const el = $('sp-timer-num');
        if (el) {
          el.textContent = supplyState.secondsLeft > 0 ? String(supplyState.secondsLeft) : '時間到!';
          el.classList.toggle('urgent', supplyState.secondsLeft <= 5);
        }
        if (supplyState.secondsLeft <= 0) {
          stopSupplyTimer();
          soundFX.timeUp();
          showToast('⏱️ 尋寶時間到！快驗貨給分！');
          renderSupplyStage();
        } else {
          soundFX.countdownPulse(supplyState.secondsLeft);
        }
      }, 1000);
      renderSupplyStage();
    });

    $('btn-sp-next')?.addEventListener('click', () => {
      soundFX.click();
      stopSupplyTimer();
      supplyState.idx += 1;
      supplyState.secondsLeft = supplyState.timerDur;
      if (activeRooms.supply) {
        activeRooms.supply.round = supplyState.idx + 1;
        refreshSupplyRoomBar();
      }
      renderSupplyStage();
    });

    stage.querySelectorAll('[data-spadd]').forEach((b) => {
      b.addEventListener('click', () => {
        stopSupplyTimer();
        const idx = Number(b.dataset.spadd);
        const pts = Number(b.dataset.pts);
        supplyState.teams[idx].score += pts;
        soundFX.win();
        triggerConfetti(50);
        showToast(`🏆 ${supplyState.teams[idx].name} 奪寶成功 ＋${pts} 分！`);
        supplyState.idx += 1;
        supplyState.secondsLeft = supplyState.timerDur;
        renderSupplyStage();
      });
    });

    $('btn-sp-t-minus')?.addEventListener('click', () => {
      if (supplyState.teams.length <= 2) return;
      soundFX.click();
      supplyState.teams.pop();
      renderSupplyStage();
    });
    $('btn-sp-t-plus')?.addEventListener('click', () => {
      if (supplyState.teams.length >= 6) return;
      soundFX.click();
      supplyState.teams.push({ name: `第 ${supplyState.teams.length + 1} 隊`, score: 0 });
      renderSupplyStage();
    });
    stage.querySelectorAll('[data-spname]').forEach((inp) => {
      inp.addEventListener('input', () => { supplyState.teams[Number(inp.dataset.spname)].name = inp.value; });
    });
    $('form-sp-custom')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = $('input-sp-custom').value.trim();
      if (!v) return;
      supplyState.customItems.unshift(v);
      supplyState.idx = 0;
      soundFX.hint();
      renderSupplyStage();
      showToast('✨ 自訂尋寶任務已上架！');
    });
  }

  let refreshSupplyRoomBar = () => {};
  function setupSupply() {
    refreshSupplyRoomBar = () =>
      renderRoomBar('supply', 'supply-room-bar', {
        getCreateOpts: () => ({ playerCount: 6, modeOpt: SUPPLY_PACKS.findIndex((p) => p.id === supplyState.packId) }),
        onRoundChange: (r) => { supplyState.idx = r.round - 1; renderSupplyStage(); }
      });
    refreshSupplyRoomBar();
    renderSupplyStage();
  }

  /* ==========================================================================
   * 5. 🙊 別說那個字（Taboo）＆ 🤸 比手畫腳（Charades）
   * ========================================================================== */
  const tabooState = {
    mode: 'taboo', // taboo | charades
    charadesPack: 'taiwan',
    hidden: false,
    deckIdx: 0,
    teams: [
      { name: '🔴 紅隊', score: 0 },
      { name: '🔵 藍隊', score: 0 }
    ],
    activeTeam: 0,
    secondsLeft: 60,
    timerId: null
  };

  function stopTabooTimer() {
    if (tabooState.timerId) {
      clearInterval(tabooState.timerId);
      tabooState.timerId = null;
    }
  }

  function getTabooDeck() {
    if (tabooState.mode === 'taboo') {
      return activeRooms.taboo ? seededShuffle(TABOO_CARDS, activeRooms.taboo.seed, 51) : TABOO_CARDS;
    }
    const pack = CHARADES_PACKS.find((p) => p.id === tabooState.charadesPack) || CHARADES_PACKS[0];
    return activeRooms.taboo ? seededShuffle(pack.words, activeRooms.taboo.seed, 52) : pack.words;
  }

  function renderTabooStage() {
    const stage = $('stage-taboo');
    if (!stage) return;
    const deck = getTabooDeck();
    const cur = deck[tabooState.deckIdx % deck.length];
    const team = tabooState.teams[tabooState.activeTeam];

    stage.innerHTML = `
      <div class="segmented segmented-lg" id="tb-mode-tabs">
        <button type="button" class="${tabooState.mode === 'taboo' ? 'active' : ''}" data-tbmode="taboo">🙊 別說那個字（禁語猜詞）</button>
        <button type="button" class="${tabooState.mode === 'charades' ? 'active' : ''}" data-tbmode="charades">🤸 比手畫腳（5大主題）</button>
      </div>

      <div class="responsive-2col">
        <div class="panel">
          <div class="music-round-top">
            <span class="badge-pill">目前出題：<strong>${escapeHtml(team.name)}</strong></span>
            <span class="badge-pill" id="tb-timer-badge" style="color:${tabooState.secondsLeft <= 10 ? 'var(--danger)' : 'var(--primary)'};">⏱️ ${tabooState.secondsLeft} 秒</span>
            <button type="button" class="chip-btn" id="btn-tb-hide">${tabooState.hidden ? '👁️ 顯示題目卡' : '🙈 蓋牌防偷瞄'}</button>
          </div>

          ${
            tabooState.mode === 'charades'
              ? `<div class="chip-wrap" style="margin-bottom:10px;">
                  ${CHARADES_PACKS.map((p) => `<button type="button" class="age-chip ${p.id === tabooState.charadesPack ? 'active' : ''}" data-chpack="${p.id}">${p.label}</button>`).join('')}
                </div>`
              : ''
          }

          <div class="taboo-card ${tabooState.hidden ? 'shielded' : ''}">
            ${
              tabooState.hidden
                ? `<div style="font-size:2.8rem;">🙈</div><strong>題目卡已暫時遮蔽</strong><small>把手機交給出題者後再點「顯示題目卡」！</small>`
                : tabooState.mode === 'taboo'
                ? `<small class="taboo-label">🎯 讓隊友猜出這個詞</small>
                   <div class="taboo-target">${escapeHtml(cur.target)}</div>
                   <div class="taboo-forbidden-title">🚫 以下 4 個禁語絕對不能說！</div>
                   <div class="taboo-forbidden-grid">
                     ${cur.forbidden.map((w) => `<span class="taboo-ban-pill">✕ ${escapeHtml(w)}</span>`).join('')}
                   </div>`
                : `<small class="taboo-label">🤸 不能出聲！只准用身體比手畫腳</small>
                   <div class="taboo-target" style="font-size:2rem;margin:14px 0;">${escapeHtml(cur)}</div>
                   <small>猜對立刻按下方「✅ 猜中 ＋1 分」！</small>`
            }
          </div>

          <div class="mode-btn-row" style="margin-top:12px;">
            <button type="button" class="btn btn-primary btn-lg" id="btn-tb-timer">${tabooState.timerId ? '⏸️ 暫停計時' : '⏱️ 開始 60 秒衝刺'}</button>
            <button type="button" class="btn btn-outline" id="btn-tb-reset-timer">🔄 重置 60 秒</button>
          </div>

          <div class="taboo-action-grid">
            <button type="button" class="btn btn-success-solid btn-lg" id="btn-tb-correct">✅ 猜中！+1 分</button>
            ${
              tabooState.mode === 'taboo'
                ? `<button type="button" class="btn btn-danger btn-lg" id="btn-tb-foul">🚨 犯規逼逼叫！-1</button>`
                : `<button type="button" class="btn btn-accent btn-lg" id="btn-tb-pass">⏭️ 跳過換一題</button>`
            }
          </div>
          ${tabooState.mode === 'taboo' ? '<button type="button" class="btn btn-ghost btn-block" id="btn-tb-pass" style="margin-top:6px;">⏭️ 跳過這題（不扣分）</button>' : ''}
        </div>

        <div class="panel">
          <div class="panel-header">
            <h3>🏆 兩隊對抗記分板</h3>
            <button type="button" class="chip-btn accent-chip" id="btn-tb-swap">🔄 換另一隊出題</button>
          </div>
          <div class="scoreboard-grid">
            ${tabooState.teams
              .map(
                (t, i) => `
              <div class="score-team-card" style="${i === tabooState.activeTeam ? 'border-color:var(--primary);box-shadow:inset 0 0 0 2px var(--primary);' : ''}">
                <input type="text" value="${escapeHtml(t.name)}" data-tbname="${i}" maxlength="10" />
                <div class="score-team-bottom">
                  <span class="score-val">${t.score} 分</span>
                  <button type="button" class="chip-btn ${i === tabooState.activeTeam ? 'accent-chip' : ''}" data-tbteam="${i}">${i === tabooState.activeTeam ? '🎤 進攻中' : '換此隊'}</button>
                </div>
              </div>`
              )
              .join('')}
          </div>
          <button type="button" class="btn btn-outline btn-block" id="btn-tb-zero" style="margin-top:12px;">🔄 分數歸零重賽</button>
        </div>
      </div>
    `;

    stage.querySelectorAll('[data-tbmode]').forEach((b) => {
      b.addEventListener('click', () => {
        soundFX.click();
        stopTabooTimer();
        tabooState.mode = b.dataset.tbmode;
        tabooState.deckIdx = Math.floor(Math.random() * 12);
        tabooState.secondsLeft = 60;
        renderTabooStage();
      });
    });

    stage.querySelectorAll('[data-chpack]').forEach((b) => {
      b.addEventListener('click', () => {
        soundFX.click();
        tabooState.charadesPack = b.dataset.chpack;
        tabooState.deckIdx = 0;
        renderTabooStage();
      });
    });

    $('btn-tb-hide')?.addEventListener('click', () => {
      soundFX.flip();
      tabooState.hidden = !tabooState.hidden;
      renderTabooStage();
    });

    $('btn-tb-timer')?.addEventListener('click', () => {
      soundFX.unlock();
      if (tabooState.timerId) {
        stopTabooTimer();
        renderTabooStage();
        return;
      }
      if (tabooState.secondsLeft <= 0) tabooState.secondsLeft = 60;
      tabooState.timerId = setInterval(() => {
        tabooState.secondsLeft -= 1;
        const badge = $('tb-timer-badge');
        if (badge) badge.textContent = `⏱️ ${tabooState.secondsLeft} 秒`;
        if (tabooState.secondsLeft <= 0) {
          stopTabooTimer();
          soundFX.timeUp();
          showToast(`⏱️ 60 秒時間到！換另一隊上場啦！`);
          tabooState.activeTeam = (tabooState.activeTeam + 1) % tabooState.teams.length;
          tabooState.secondsLeft = 60;
          tabooState.hidden = true;
          renderTabooStage();
        } else if (tabooState.secondsLeft <= 10) {
          soundFX.countdownPulse(tabooState.secondsLeft);
        }
      }, 1000);
      renderTabooStage();
    });

    $('btn-tb-reset-timer')?.addEventListener('click', () => {
      soundFX.click();
      stopTabooTimer();
      tabooState.secondsLeft = 60;
      renderTabooStage();
    });

    $('btn-tb-correct')?.addEventListener('click', () => {
      tabooState.teams[tabooState.activeTeam].score += 1;
      tabooState.deckIdx += 1;
      soundFX.win();
      renderTabooStage();
    });

    $('btn-tb-foul')?.addEventListener('click', () => {
      tabooState.teams[tabooState.activeTeam].score = Math.max(0, tabooState.teams[tabooState.activeTeam].score - 1);
      tabooState.deckIdx += 1;
      soundFX.buzzer();
      showToast('🚨 逼逼！！說到禁語啦！扣 1 分換下一題！');
      renderTabooStage();
    });

    $('btn-tb-pass')?.addEventListener('click', () => {
      soundFX.click();
      tabooState.deckIdx += 1;
      renderTabooStage();
    });

    $('btn-tb-swap')?.addEventListener('click', () => {
      soundFX.click();
      stopTabooTimer();
      tabooState.activeTeam = (tabooState.activeTeam + 1) % tabooState.teams.length;
      tabooState.secondsLeft = 60;
      tabooState.hidden = true;
      renderTabooStage();
    });

    stage.querySelectorAll('[data-tbteam]').forEach((b) => {
      b.addEventListener('click', () => { soundFX.click(); tabooState.activeTeam = Number(b.dataset.tbteam); renderTabooStage(); });
    });
    stage.querySelectorAll('[data-tbname]').forEach((inp) => {
      inp.addEventListener('input', () => { tabooState.teams[Number(inp.dataset.tbname)].name = inp.value; });
    });
    $('btn-tb-zero')?.addEventListener('click', () => {
      soundFX.click();
      tabooState.teams.forEach((t) => { t.score = 0; });
      renderTabooStage();
    });
  }

  let refreshTabooRoomBar = () => {};
  function setupTaboo() {
    refreshTabooRoomBar = () =>
      renderRoomBar('taboo', 'taboo-room-bar', {
        getCreateOpts: () => ({ playerCount: 4, modeOpt: tabooState.mode === 'taboo' ? 0 : 1 }),
        onRoundChange: (r) => { tabooState.deckIdx = r.round - 1; renderTabooStage(); }
      });
    refreshTabooRoomBar();
    renderTabooStage();
  }

  /* ==========================================================================
   * 6. ⚡ 反應三合一（⏱️ 完美一秒 ＋ 🚦 手速王 ＋ 🧠 色字大戰）
   * ========================================================================== */
  const reflexState = {
    sub: 'onesec', // onesec | react | stroop
    playerName: '1 號玩家',
    // 完美一秒
    targetSec: 7.42,
    osRunning: false,
    osStartMs: 0,
    osRaf: null,
    osResult: null,
    osBoard: [],
    // 手速王
    rxPhase: 'idle', // idle | wait | decoy | go | done
    rxTimers: [],
    rxGoMs: 0,
    rxDecoyText: '',
    rxResult: null,
    rxBoard: [],
    // 色字大戰
    stRunning: false,
    stTimeLeft: 45,
    stTimerId: null,
    stScore: 0,
    stStreak: 0,
    stBest: 0,
    stQuestion: null
  };

  function stopReflexTimers() {
    if (reflexState.osRaf) { cancelAnimationFrame(reflexState.osRaf); reflexState.osRaf = null; }
    reflexState.osRunning = false;
    reflexState.rxTimers.forEach((t) => clearTimeout(t));
    reflexState.rxTimers = [];
    if (reflexState.rxPhase === 'wait' || reflexState.rxPhase === 'decoy') reflexState.rxPhase = 'idle';
    if (reflexState.stTimerId) { clearInterval(reflexState.stTimerId); reflexState.stTimerId = null; }
    reflexState.stRunning = false;
  }

  function makeStroopQuestion() {
    const isArrow = Math.random() < 0.45;
    if (isArrow) {
      const dirs = [
        { id: 'left', arrow: '⬅️', text: '左' },
        { id: 'right', arrow: '➡️', text: '右' },
        { id: 'up', arrow: '⬆️', text: '上' },
        { id: 'down', arrow: '⬇️', text: '下' }
      ];
      const arrowD = dirs[Math.floor(Math.random() * 4)];
      let textD = dirs[Math.floor(Math.random() * 4)];
      if (Math.random() < 0.78) {
        while (textD.id === arrowD.id) textD = dirs[Math.floor(Math.random() * 4)];
      }
      const askArrow = Math.random() < 0.5;
      return {
        rule: askArrow ? '🧭 看【箭頭指的方向】！別管文字！' : '📝 看【文字寫的方向】！別管箭頭！',
        displayHtml: `<div style="font-size:3.2rem;line-height:1.1;">${arrowD.arrow}</div><div style="font-size:2.2rem;font-weight:900;">寫著：「${textD.text}」</div>`,
        answer: askArrow ? arrowD.id : textD.id,
        options: dirs.map((d) => ({ id: d.id, label: `${d.arrow} ${d.text}` }))
      };
    } else {
      const colors = [
        { id: 'red', name: '紅', hex: '#ef4444' },
        { id: 'blue', name: '藍', hex: '#2563eb' },
        { id: 'green', name: '綠', hex: '#16a34a' },
        { id: 'yellow', name: '黃', hex: '#eab308' }
      ];
      const wordC = colors[Math.floor(Math.random() * 4)];
      let inkC = colors[Math.floor(Math.random() * 4)];
      if (Math.random() < 0.8) {
        while (inkC.id === wordC.id) inkC = colors[Math.floor(Math.random() * 4)];
      }
      const askInk = Math.random() < 0.55;
      return {
        rule: askInk ? '🎨 選【字體的顏色】！別唸字義！' : '📝 選【文字的意思】！別看顏色！',
        displayHtml: `<div style="font-size:4.2rem;font-weight:900;color:${inkC.hex};text-shadow:0 2px 0 rgba(0,0,0,0.12);">${wordC.name}</div>`,
        answer: askInk ? inkC.id : wordC.id,
        options: colors.map((c) => ({ id: c.id, label: c.name, hex: c.hex }))
      };
    }
  }

  function renderReflexStage() {
    const stage = $('stage-reflex');
    if (!stage) return;

    stage.innerHTML = `
      <div class="segmented segmented-lg" id="rf-sub-tabs">
        <button type="button" class="${reflexState.sub === 'onesec' ? 'active' : ''}" data-rfsub="onesec">⏱️ 完美一秒</button>
        <button type="button" class="${reflexState.sub === 'react' ? 'active' : ''}" data-rfsub="react">🚦 手速王</button>
        <button type="button" class="${reflexState.sub === 'stroop' ? 'active' : ''}" data-rfsub="stroop">🧠 色字大戰</button>
      </div>

      <div class="panel" style="margin-bottom:12px;">
        <div class="inline-add-form">
          <input type="text" id="input-rf-player" value="${escapeHtml(reflexState.playerName)}" placeholder="目前挑戰者暱稱（如：媽媽、阿明）" maxlength="12" />
          <button type="button" class="btn btn-sm btn-outline" id="btn-rf-next-p">換下一號 ▶</button>
        </div>
      </div>

      ${
        reflexState.sub === 'onesec'
          ? `
        <div class="responsive-2col">
          <div class="panel">
            <div class="panel-header">
              <h3>⏱️ 完美一秒（3 秒後全黑盲數！）</h3>
              <button type="button" class="chip-btn" id="btn-os-new-target">🎲 換目標秒數</button>
            </div>
            <div class="reflex-arena ${reflexState.osRunning ? 'blind-ready' : ''}" id="os-arena">
              <span class="badge-pill">🎯 目標時間：<strong>${reflexState.targetSec.toFixed(2)} 秒</strong>（超過 0.01 秒就爆！）</span>
              <div class="reflex-big-clock" id="os-clock">${reflexState.osRunning ? '0.00' : reflexState.osResult ? `${reflexState.osResult.actual.toFixed(2)} 秒` : `${reflexState.targetSec.toFixed(2)} 秒`}</div>
              <p id="os-status">${
                reflexState.osRunning
                  ? '前 3 秒看得到讀秒，之後畫面全黑靠自己心裡默數！'
                  : reflexState.osResult
                  ? reflexState.osResult.msg
                  : '按下開始後專心在心裡默數，最接近且不超過目標就封神！'
              }</p>
            </div>
            <button type="button" class="btn ${reflexState.osRunning ? 'btn-danger' : 'btn-primary'} btn-lg btn-block" id="btn-os-action" style="margin-top:12px;">
              ${reflexState.osRunning ? '✋ 停！！就是現在！' : '▶️ 開始計時盲數！'}
            </button>
          </div>
          <div class="panel">
            <div class="panel-header"><h3>🏆 本場秒感排行榜</h3><button type="button" class="text-btn" id="btn-os-clear">清空</button></div>
            <div class="mini-log-list">
              ${
                reflexState.osBoard.length
                  ? reflexState.osBoard
                      .map((r, i) => `<div class="mini-log-item"><span>#${i + 1} <strong>${escapeHtml(r.name)}</strong>（目標 ${r.target.toFixed(2)}s）</span><span>${r.busted ? `💥 超過 ${r.actual.toFixed(2)}s` : `✨ ${r.actual.toFixed(2)}s（差 ${r.err.toFixed(2)}s）`}</span></div>`)
                      .join('')
                  : '<small>尚無紀錄，快按下開始測測誰的內建時鐘最準！</small>'
              }
            </div>
          </div>
        </div>`
          : reflexState.sub === 'react'
          ? `
        <div class="responsive-2col">
          <div class="panel">
            <div class="panel-header"><h3>🚦 手速王（變綠才按・抓假動作！）</h3></div>
            <button type="button" class="react-pad phase-${reflexState.rxPhase}" id="btn-rx-pad">
              ${
                reflexState.rxPhase === 'idle'
                  ? `<div style="font-size:3rem;">🚦</div><strong>點擊這裡開始等待！</strong><small>變「🟢 綠燈」瞬間快按！小心黃燈／藍燈假動作！</small>`
                  : reflexState.rxPhase === 'wait'
                  ? `<div style="font-size:3rem;">🔴</div><strong>紅燈等待中…千萬別偷跑！</strong><small>屏住呼吸盯緊螢幕…</small>`
                  : reflexState.rxPhase === 'decoy'
                  ? `<div style="font-size:3rem;">🟡</div><strong>${escapeHtml(reflexState.rxDecoyText)}</strong><small>⚠️ 這是假動作誘餌！忍住別按！</small>`
                  : reflexState.rxPhase === 'go'
                  ? `<div style="font-size:3.5rem;">🟢</div><strong style="font-size:1.7rem;">綠燈！！快按下去！！</strong>`
                  : `<div style="font-size:2.6rem;">${reflexState.rxResult?.foul ? '🚨' : '⚡'}</div><strong>${escapeHtml(reflexState.rxResult?.title || '')}</strong><small>${escapeHtml(reflexState.rxResult?.sub || '再點一次挑戰下一輪！')}</small>`
              }
            </button>
          </div>
          <div class="panel">
            <div class="panel-header"><h3>⚡ 毫秒反應排行榜（人類平均約 260ms）</h3><button type="button" class="text-btn" id="btn-rx-clear">清空</button></div>
            <div class="mini-log-list">
              ${
                reflexState.rxBoard.length
                  ? reflexState.rxBoard
                      .map((r, i) => `<div class="mini-log-item"><span>#${i + 1} <strong>${escapeHtml(r.name)}</strong></span><span>${r.foul ? '🚨 搶跑犯規' : `⚡ ${r.ms} ms`}</span></div>`)
                      .join('')
                  : '<small>點左側紅綠燈區開始測反應速度！</small>'
              }
            </div>
          </div>
        </div>`
          : `
        <div class="panel">
          <div class="music-round-top">
            <span class="badge-pill">🏆 分數：<strong>${reflexState.stScore}</strong></span>
            <span class="badge-pill">🔥 連擊：<strong>${reflexState.stStreak}</strong></span>
            <span class="badge-pill">👑 最高紀錄：<strong>${reflexState.stBest}</strong></span>
            <span class="badge-pill" id="st-clock-pill" style="color:var(--danger);">⏱️ ${reflexState.stTimeLeft} 秒</span>
          </div>
          ${
            !reflexState.stRunning
              ? `<div class="reflex-arena">
                  <div style="font-size:3rem;">🧠</div>
                  <h3>眼見為憑就輸了（45 秒色字＆方向錯亂賽）</h3>
                  <p>字寫「紅」但顏色是藍、箭頭指右但寫「左」！看清楚每題規則連擊拿高分！</p>
                  <button type="button" class="btn btn-primary btn-lg" id="btn-st-start" style="margin-top:10px;">🚀 開始 45 秒大腦考驗！</button>
                </div>`
              : `<div class="reflex-arena">
                  <div class="stroop-rule-pill">${reflexState.stQuestion.rule}</div>
                  <div style="margin:14px 0;">${reflexState.stQuestion.displayHtml}</div>
                  <div class="stroop-opts-grid">
                    ${reflexState.stQuestion.options
                      .map(
                        (o) => `<button type="button" class="btn btn-outline btn-lg stroop-opt-btn" data-stopt="${o.id}" ${o.hex ? `style="border-color:${o.hex};"` : ''}>${o.label}</button>`
                      )
                      .join('')}
                  </div>
                </div>`
          }
        </div>`
      }
    `;

    stage.querySelectorAll('[data-rfsub]').forEach((b) => {
      b.addEventListener('click', () => {
        soundFX.click();
        stopReflexTimers();
        reflexState.sub = b.dataset.rfsub;
        renderReflexStage();
      });
    });

    $('input-rf-player')?.addEventListener('input', (e) => { reflexState.playerName = e.target.value || '玩家'; });
    $('btn-rf-next-p')?.addEventListener('click', () => {
      soundFX.click();
      const m = reflexState.playerName.match(/^(\d+)/);
      const nextNum = m ? Number(m[1]) + 1 : 2;
      reflexState.playerName = `${nextNum} 號玩家`;
      renderReflexStage();
    });

    // --- 完美一秒事件 ---
    $('btn-os-new-target')?.addEventListener('click', () => {
      soundFX.click();
      stopReflexTimers();
      reflexState.targetSec = Number((4.5 + Math.random() * 5.5).toFixed(2));
      reflexState.osResult = null;
      renderReflexStage();
    });

    $('btn-os-action')?.addEventListener('click', () => {
      soundFX.unlock();
      if (!reflexState.osRunning) {
        reflexState.osRunning = true;
        reflexState.osResult = null;
        reflexState.osStartMs = performance.now();
        soundFX.click();
        renderReflexStage();
        const tick = () => {
          if (!reflexState.osRunning) return;
          const elapsed = (performance.now() - reflexState.osStartMs) / 1000;
          const clk = $('os-clock');
          const arena = $('os-arena');
          const st = $('os-status');
          if (elapsed < 3.0) {
            if (clk) clk.textContent = `${elapsed.toFixed(2)} 秒`;
          } else {
            if (arena) arena.classList.add('blind-dark');
            if (clk) clk.textContent = '🌑 盲數中…';
            if (st) st.textContent = `畫面已變黑！靠心裡默數到 ${reflexState.targetSec.toFixed(2)} 秒立刻按停！`;
          }
          reflexState.osRaf = requestAnimationFrame(tick);
        };
        reflexState.osRaf = requestAnimationFrame(tick);
      } else {
        const actual = (performance.now() - reflexState.osStartMs) / 1000;
        stopReflexTimers();
        const busted = actual > reflexState.targetSec;
        const err = Math.abs(reflexState.targetSec - actual);
        let msg = '';
        if (busted) {
          soundFX.boom();
          msg = `🚨 警報大響！你按在 ${actual.toFixed(2)} 秒，超過目標 ${err.toFixed(2)} 秒爆掉了！`;
        } else if (err <= 0.15) {
          soundFX.win();
          triggerConfetti(90);
          msg = `👑 人體原子鐘！！只差 ${err.toFixed(2)} 秒！全場膜拜！`;
        } else {
          soundFX.hint();
          msg = `✨ 漂亮沒爆掉！你按在 ${actual.toFixed(2)} 秒，距離目標只差 ${err.toFixed(2)} 秒！`;
        }
        reflexState.osResult = { actual, err, busted, msg };
        reflexState.osBoard.push({ name: reflexState.playerName, target: reflexState.targetSec, actual, err, busted });
        reflexState.osBoard.sort((a, b) => (a.busted !== b.busted ? (a.busted ? 1 : -1) : a.err - b.err));
        renderReflexStage();
      }
    });

    $('btn-os-clear')?.addEventListener('click', () => { reflexState.osBoard = []; renderReflexStage(); });

    // --- 手速王事件 ---
    $('btn-rx-pad')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      soundFX.unlock();
      if (reflexState.rxPhase === 'idle' || reflexState.rxPhase === 'done') {
        stopReflexTimers();
        reflexState.rxPhase = 'wait';
        reflexState.rxResult = null;
        soundFX.click();
        renderReflexStage();

        const hasDecoy = Math.random() < 0.55;
        const decoyDelay = 1200 + Math.random() * 1400;
        const goDelay = hasDecoy ? decoyDelay + 900 + Math.random() * 1600 : 1400 + Math.random() * 2400;

        if (hasDecoy) {
          reflexState.rxTimers.push(
            setTimeout(() => {
              if (reflexState.rxPhase !== 'wait') return;
              reflexState.rxPhase = 'decoy';
              reflexState.rxDecoyText = Math.random() < 0.5 ? '🟡 黃燈！快按…才怪！' : '🔵 藍燈假動作！別上當！';
              soundFX.no();
              renderReflexStage();
              reflexState.rxTimers.push(
                setTimeout(() => {
                  if (reflexState.rxPhase === 'decoy') {
                    reflexState.rxPhase = 'wait';
                    renderReflexStage();
                  }
                }, 650)
              );
            }, decoyDelay)
          );
        }

        reflexState.rxTimers.push(
          setTimeout(() => {
            if (reflexState.rxPhase !== 'wait' && reflexState.rxPhase !== 'decoy') return;
            reflexState.rxPhase = 'go';
            reflexState.rxGoMs = performance.now();
            soundFX.hint();
            renderReflexStage();
          }, goDelay)
        );
      } else if (reflexState.rxPhase === 'wait' || reflexState.rxPhase === 'decoy') {
        stopReflexTimers();
        reflexState.rxPhase = 'done';
        soundFX.buzzer();
        reflexState.rxResult = {
          foul: true,
          title: '🚨 搶跑犯規！全場都看到你偷按了！',
          sub: '還沒變綠燈就忍不住按下去啦！點這裡再試一次'
        };
        reflexState.rxBoard.push({ name: reflexState.playerName, ms: 9999, foul: true });
        reflexState.rxBoard.sort((a, b) => a.ms - b.ms);
        renderReflexStage();
      } else if (reflexState.rxPhase === 'go') {
        const ms = Math.round(performance.now() - reflexState.rxGoMs);
        stopReflexTimers();
        reflexState.rxPhase = 'done';
        const rank = ms < 200 ? '⚡ 根本電競外掛神手！' : ms < 270 ? '🔥 超越人類平均的快槍俠！' : ms < 360 ? '👍 穩健正常反應！' : '🐢 剛睡醒慢慢來的樹懶～';
        soundFX.win();
        if (ms < 230) triggerConfetti(60);
        reflexState.rxResult = { foul: false, title: `⚡ ${ms} 毫秒！${rank}`, sub: '點擊這裡立刻挑戰下一輪！' };
        reflexState.rxBoard.push({ name: reflexState.playerName, ms, foul: false });
        reflexState.rxBoard.sort((a, b) => a.ms - b.ms);
        renderReflexStage();
      }
    });
    $('btn-rx-clear')?.addEventListener('click', () => { reflexState.rxBoard = []; renderReflexStage(); });

    // --- 色字大戰事件 ---
    $('btn-st-start')?.addEventListener('click', () => {
      soundFX.unlock();
      stopReflexTimers();
      reflexState.stRunning = true;
      reflexState.stScore = 0;
      reflexState.stStreak = 0;
      reflexState.stTimeLeft = 45;
      reflexState.stQuestion = makeStroopQuestion();
      soundFX.click();
      renderReflexStage();
      reflexState.stTimerId = setInterval(() => {
        reflexState.stTimeLeft -= 1;
        const pill = $('st-clock-pill');
        if (pill) pill.textContent = `⏱️ ${reflexState.stTimeLeft} 秒`;
        if (reflexState.stTimeLeft <= 0) {
          stopReflexTimers();
          if (reflexState.stScore > reflexState.stBest) reflexState.stBest = reflexState.stScore;
          soundFX.win();
          triggerConfetti(70);
          showToast(`🧠 時間到！${reflexState.playerName} 拿到 ${reflexState.stScore} 分！`);
          renderReflexStage();
        } else if (reflexState.stTimeLeft <= 5) {
          soundFX.countdownPulse(reflexState.stTimeLeft);
        }
      }, 1000);
    });

    stage.querySelectorAll('[data-stopt]').forEach((b) => {
      b.addEventListener('click', () => {
        if (!reflexState.stRunning) return;
        const pick = b.dataset.stopt;
        if (pick === reflexState.stQuestion.answer) {
          reflexState.stStreak += 1;
          const mult = reflexState.stStreak >= 8 ? 3 : reflexState.stStreak >= 4 ? 2 : 1;
          reflexState.stScore += 10 * mult;
          if (reflexState.stScore > reflexState.stBest) reflexState.stBest = reflexState.stScore;
          soundFX.hint();
        } else {
          reflexState.stStreak = 0;
          reflexState.stScore = Math.max(0, reflexState.stScore - 5);
          soundFX.no();
        }
        reflexState.stQuestion = makeStroopQuestion();
        renderReflexStage();
      });
    });
  }

  let refreshReflexRoomBar = () => {};
  function setupReflex() {
    refreshReflexRoomBar = () =>
      renderRoomBar('reflex', 'reflex-room-bar', {
        getCreateOpts: () => ({ playerCount: 4, modeOpt: reflexState.sub === 'onesec' ? 0 : reflexState.sub === 'react' ? 1 : 2 }),
        onRoundChange: (r) => {
          const targetPick = seededShuffle([5.25, 6.42, 7.18, 7.77, 8.35, 9.12], r.seed, r.round)[0];
          reflexState.targetSec = targetPick;
          renderReflexStage();
        }
      });
    refreshReflexRoomBar();
    renderReflexStage();
  }

  /* ==========================================================================
   * 7. 👁️ 暗號對上了（眨眼找夥伴 ＋ 單數人孤單騙子）
   * ========================================================================== */
  const winkState = {
    playerCount: 6,
    seed: Math.floor(Math.random() * 65536),
    assignments: [], // array of { emoji, name, tip, isBluffer }
    viewingSeat: null,
    revealedAll: false,
    secondsLeft: 90,
    timerId: null
  };

  function stopWinkTimer() {
    if (winkState.timerId) { clearInterval(winkState.timerId); winkState.timerId = null; }
  }

  function dealWinkRoles(seedOverride = null) {
    stopWinkTimer();
    const base = seedOverride !== null ? seedOverride : Math.floor(Math.random() * 65536);
    winkState.seed = base;
    const pairCount = Math.floor(winkState.playerCount / 2);
    const chosen = seededShuffle(WINK_EMOJIS, base, 61).slice(0, pairCount);
    const deck = [];
    chosen.forEach((em) => {
      deck.push({ ...em, isBluffer: false });
      deck.push({ ...em, isBluffer: false });
    });
    if (winkState.playerCount % 2 === 1) {
      deck.push({
        emoji: '🦊',
        name: '孤單騙子（全場無配對！）',
        tip: '全場沒有人跟你一樣！快亂眨眼、亂嘟嘴把別人的真愛拐走就你贏！',
        isBluffer: true
      });
    }
    winkState.assignments = seededShuffle(deck, base, 67);
    winkState.viewingSeat = null;
    winkState.revealedAll = false;
    winkState.secondsLeft = 90;
    renderWinkStage();
  }

  function renderWinkStage() {
    const stage = $('stage-wink');
    if (!stage) return;
    const hasBluffer = winkState.playerCount % 2 === 1;
    const curCard = winkState.viewingSeat !== null ? winkState.assignments[winkState.viewingSeat] : null;

    stage.innerHTML = `
      <div class="responsive-2col">
        <div class="panel">
          <div class="panel-header">
            <h3>👥 設定人數（4～12 人）</h3>
            <div class="mini-stepper">
              <button type="button" id="btn-wk-p-minus">−</button>
              <span>${winkState.playerCount} 人</span>
              <button type="button" id="btn-wk-p-plus">+</button>
            </div>
          </div>
          <div class="role-summary-bar" style="margin-bottom:12px;">
            <span class="role-pill civ">💘 真愛表情配對 <strong>${Math.floor(winkState.playerCount / 2)} 對</strong></span>
            ${hasBluffer ? '<span class="role-pill und">🦊 孤單騙子 <strong>1 人</strong></span>' : '<span class="role-pill blk">單數人會加入「孤單騙子」喔！</span>'}
          </div>
          <p class="hint-note" style="margin:0 0 10px;">點自己的座號秘密查看專屬表情暗號（開房後每人直接在自己手機選座號看！）：</p>
          <div class="seat-grid">
            ${Array.from({ length: winkState.playerCount }, (_, i) => `<button type="button" class="seat-btn ${winkState.viewingSeat === i ? 'active' : ''}" data-wkseat="${i}">${i + 1} 號</button>`).join('')}
          </div>

          ${
            curCard
              ? `<div class="wink-secret-card ${curCard.isBluffer ? 'is-bluffer' : ''}">
                  <span class="badge-pill">${winkState.viewingSeat + 1} 號的秘密表情暗號</span>
                  <div class="wink-big-emoji">${curCard.emoji}</div>
                  <strong>${escapeHtml(curCard.name)}</strong>
                  <p>${escapeHtml(curCard.tip)}</p>
                  <button type="button" class="btn btn-outline btn-sm" id="btn-wk-hide">🙈 看完了！立刻蓋牌</button>
                </div>`
              : ''
          }
          <button type="button" class="btn btn-primary btn-block" id="btn-wk-redeal" style="margin-top:12px;">🔀 重新洗牌分配新暗號</button>
        </div>

        <div class="panel">
          <div class="panel-header">
            <h3>👀 無聲擠眉弄眼搜尋階段</h3>
            <span class="badge-pill" id="wk-timer-pill">⏱️ ${winkState.secondsLeft} 秒</span>
          </div>
          <p class="hint-note">倒數開始後「全場禁止講話」！偷偷環顧四周，對著眼神對到的人做出你的表情暗號！確認找到另一半就同時舉手大喊「暗號對上了！」</p>
          <div class="mode-btn-row" style="margin-top:10px;">
            <button type="button" class="btn btn-primary btn-lg" id="btn-wk-timer">${winkState.timerId ? '⏸️ 暫停倒數' : '⏱️ 啟動 90 秒無聲搜尋'}</button>
            <button type="button" class="btn btn-accent btn-lg" id="btn-wk-reveal">💘 揭曉全場配對真相</button>
          </div>
          ${
            winkState.revealedAll
              ? `<div class="result-roster" style="margin-top:14px;">
                  ${winkState.assignments
                    .map((a, i) => `<div class="roster-row"><span><strong>${i + 1} 號玩家</strong></span><span>${a.emoji} ${escapeHtml(a.name)}</span></div>`)
                    .join('')}
                </div>`
              : ''
          }
        </div>
      </div>
    `;

    $('btn-wk-p-minus')?.addEventListener('click', () => {
      if (winkState.playerCount <= 4) return;
      soundFX.click();
      winkState.playerCount -= 1;
      dealWinkRoles();
    });
    $('btn-wk-p-plus')?.addEventListener('click', () => {
      if (winkState.playerCount >= 12) return;
      soundFX.click();
      winkState.playerCount += 1;
      dealWinkRoles();
    });
    stage.querySelectorAll('[data-wkseat]').forEach((b) => {
      b.addEventListener('click', () => {
        soundFX.flip();
        const s = Number(b.dataset.wkseat);
        winkState.viewingSeat = winkState.viewingSeat === s ? null : s;
        renderWinkStage();
      });
    });
    $('btn-wk-hide')?.addEventListener('click', () => {
      soundFX.hideCard();
      winkState.viewingSeat = null;
      renderWinkStage();
    });
    $('btn-wk-redeal')?.addEventListener('click', () => {
      soundFX.flip();
      if (activeRooms.wink) {
        activeRooms.wink.round += 1;
        refreshWinkRoomBar();
        dealWinkRoles(activeRooms.wink.seed + activeRooms.wink.round * 43);
      } else {
        dealWinkRoles();
      }
    });
    $('btn-wk-timer')?.addEventListener('click', () => {
      soundFX.unlock();
      if (winkState.timerId) { stopWinkTimer(); renderWinkStage(); return; }
      if (winkState.secondsLeft <= 0) winkState.secondsLeft = 90;
      winkState.timerId = setInterval(() => {
        winkState.secondsLeft -= 1;
        const p = $('wk-timer-pill');
        if (p) p.textContent = `⏱️ ${winkState.secondsLeft} 秒`;
        if (winkState.secondsLeft <= 0) {
          stopWinkTimer();
          soundFX.timeUp();
          showToast('⏱️ 時間到！快喊出你們找到的另一半並揭曉真相！');
          renderWinkStage();
        } else if (winkState.secondsLeft <= 5) {
          soundFX.countdownPulse(winkState.secondsLeft);
        }
      }, 1000);
      renderWinkStage();
    });
    $('btn-wk-reveal')?.addEventListener('click', () => {
      stopWinkTimer();
      winkState.revealedAll = true;
      soundFX.win();
      triggerConfetti(70);
      renderWinkStage();
    });
  }

  let refreshWinkRoomBar = () => {};
  function setupWink() {
    refreshWinkRoomBar = () =>
      renderRoomBar('wink', 'wink-room-bar', {
        getCreateOpts: () => ({ playerCount: winkState.playerCount, modeOpt: 0 }),
        onRoundChange: (r) => dealWinkRoles(r.seed + r.round * 43)
      });
    refreshWinkRoomBar();
    dealWinkRoles();
  }

  // 啟動本模組全部 7 款遊戲
  setupBingo();
  setupPrice();
  setupDice();
  setupSupply();
  setupTaboo();
  setupReflex();
  setupWink();

  return {
    stopAllActivities() {
      stopSupplyTimer();
      stopTabooTimer();
      stopReflexTimers();
      stopWinkTimer();
    },
    handlesGame(gameId) {
      return Object.prototype.hasOwnProperty.call(activeRooms, gameId);
    },
    joinPartyRoom(decoded, initialRound = 1) {
      const g = decoded.gameId;
      activeRooms[g] = { ...decoded, round: Math.max(1, initialRound) };
      if (g === 'bingo') {
        bingoState.size = [3, 4, 5].includes(decoded.modeOpt) ? decoded.modeOpt : 5;
        refreshBingoRoomBar();
        rebuildBingoGame(true);
      } else if (g === 'price') {
        const pk = PRICE_PACKS[decoded.modeOpt] || PRICE_PACKS[0];
        priceState.packId = pk.id;
        refreshPriceRoomBar();
        buildPriceDeck(decoded.seed);
        priceState.idx = (activeRooms.price.round - 1) % Math.max(1, priceState.deck.length);
        resetPriceRound();
      } else if (g === 'dice') {
        diceState.playerCount = Math.min(10, Math.max(2, decoded.playerCount));
        diceState.mode = decoded.modeOpt === 1 ? 'liar' : 'sybala';
        refreshDiceRoomBar();
        rollLiarHands(decoded.seed + activeRooms.dice.round * 37);
      } else if (g === 'supply') {
        const pk = SUPPLY_PACKS[decoded.modeOpt] || SUPPLY_PACKS[0];
        supplyState.packId = pk.id;
        supplyState.idx = activeRooms.supply.round - 1;
        refreshSupplyRoomBar();
        renderSupplyStage();
      } else if (g === 'taboo') {
        tabooState.mode = decoded.modeOpt === 1 ? 'charades' : 'taboo';
        tabooState.deckIdx = activeRooms.taboo.round - 1;
        refreshTabooRoomBar();
        renderTabooStage();
      } else if (g === 'reflex') {
        reflexState.sub = decoded.modeOpt === 1 ? 'react' : decoded.modeOpt === 2 ? 'stroop' : 'onesec';
        reflexState.targetSec = seededShuffle([5.25, 6.42, 7.18, 7.77, 8.35, 9.12], decoded.seed, activeRooms.reflex.round)[0];
        refreshReflexRoomBar();
        renderReflexStage();
      } else if (g === 'wink') {
        winkState.playerCount = Math.min(12, Math.max(4, decoded.playerCount));
        refreshWinkRoomBar();
        dealWinkRoles(decoded.seed + activeRooms.wink.round * 43);
      }
    }
  };
}
