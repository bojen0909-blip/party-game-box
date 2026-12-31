/**
 * 派對遊戲盒 v4.0 — 新增免伺服器派對遊戲模組 B（6 款創意／繪圖／推理／社交）
 * 8.  🌈 蛔蟲大作戰（1～100 價值觀光譜排序） (wave)
 * 9.  🎨 畫畫接力＆你畫我猜（觸控 Canvas 畫板＋崩壞史回放） (draw)
 * 10. 🤥 唬爛研究所（冷知識掰假答案投票） (bluff)
 * 11. 🎤 幹話擂台（神回覆兩兩 PK＋救命句） (quip)
 * 12. 🎭 暗令（行為版誰是臥底） (anling)
 * 13. 🎯 誰最有可能（匿名補一刀反殺）＆ 真心話大冒險轉盤 (likely)
 */

import {
  WAVE_SPECTRUMS,
  DRAW_PROMPTS,
  BLUFF_QUESTIONS,
  QUIP_PROMPTS,
  ANLING_PAIRS,
  ANLING_TOPICS,
  LIKELY_PACKS,
  TRUTH_PROMPTS,
  DARE_PROMPTS
} from './wanpai-data.js';
import { soundFX } from './sound.js';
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

export function initWanpaiGamesB(hostApi) {
  const { showToast, openQrModal, openActionModal, closeActionModal, triggerConfetti } = hostApi;

  const activeRooms = {
    wave: null,
    draw: null,
    bluff: null,
    quip: null,
    anling: null,
    likely: null
  };

  function renderRoomBar(gameId, containerId, { getCreateOpts, onRoundChange }) {
    const box = $(containerId);
    if (!box) return;
    const room = activeRooms[gameId];
    const meta = PARTY_GAMES.find((g) => g.id === gameId);
    if (!room) {
      box.innerHTML = `
        <div class="grb-left"><span>📱 本機／離線同桌模式</span></div>
        <button type="button" class="btn btn-sm btn-accent" data-crb="${gameId}">📲 開房產生 QR／代碼</button>
      `;
      box.querySelector(`[data-crb="${gameId}"]`).addEventListener('click', () => {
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
          <button type="button" class="chip-btn" data-prevb="${gameId}">◀</button>
          <button type="button" class="chip-btn" data-nextb="${gameId}">下一局 ▶</button>
          <button type="button" class="chip-btn accent-chip" data-qrb="${gameId}">📲 QR</button>
          <button type="button" class="chip-btn" data-leaveb="${gameId}">離房</button>
        </div>
      `;
      box.querySelector(`[data-prevb="${gameId}"]`).addEventListener('click', () => {
        if (room.round <= 1) return;
        soundFX.click();
        room.round -= 1;
        renderRoomBar(gameId, containerId, { getCreateOpts, onRoundChange });
        onRoundChange?.(room);
      });
      box.querySelector(`[data-nextb="${gameId}"]`).addEventListener('click', () => {
        soundFX.flip();
        room.round += 1;
        renderRoomBar(gameId, containerId, { getCreateOpts, onRoundChange });
        onRoundChange?.(room);
      });
      box.querySelector(`[data-qrb="${gameId}"]`).addEventListener('click', () => {
        soundFX.click();
        openQrModal(room.code, buildPartyShareUrl(room.code, room.round), `${meta.emoji} ${meta.title}`);
      });
      box.querySelector(`[data-leaveb="${gameId}"]`).addEventListener('click', () => {
        soundFX.click();
        activeRooms[gameId] = null;
        renderRoomBar(gameId, containerId, { getCreateOpts, onRoundChange });
        showToast('已切回本機模式');
      });
    }
  }

  /* ==========================================================================
   * 8. 🌈 蛔蟲大作戰（1～100 價值觀光譜合作排序）
   * ========================================================================== */
  const waveState = {
    playerCount: 5,
    pack: 'all',
    seed: Math.floor(Math.random() * 65536),
    spectrumIdx: 0,
    hearts: 3,
    cards: [], // { seat, name, num, clue, revealed }
    viewingSeat: null,
    flippedCount: 0,
    mistakes: 0
  };

  function getWavePool() {
    const raw = waveState.pack === 'all' ? WAVE_SPECTRUMS : WAVE_SPECTRUMS.filter((s) => s.pack === waveState.pack);
    return activeRooms.wave ? seededShuffle(raw, activeRooms.wave.seed, 81) : raw;
  }

  function dealWaveRound(seedOverride = null) {
    const base = seedOverride !== null ? seedOverride : Math.floor(Math.random() * 65536);
    waveState.seed = base;
    const nums = seededShuffle(Array.from({ length: 100 }, (_, i) => i + 1), base, 83).slice(0, waveState.playerCount);
    waveState.cards = nums.map((n, i) => ({
      seat: i + 1,
      name: `${i + 1} 號玩家`,
      num: n,
      clue: '',
      revealed: false
    }));
    waveState.viewingSeat = null;
    waveState.flippedCount = 0;
    waveState.mistakes = 0;
    waveState.hearts = 3;
    renderWaveStage();
  }

  function renderWaveStage() {
    const stage = $('stage-wave');
    if (!stage) return;
    const pool = getWavePool();
    const spec = pool[waveState.spectrumIdx % pool.length];
    const viewingCard = waveState.viewingSeat !== null ? waveState.cards.find((c) => c.seat === waveState.viewingSeat) : null;
    const allDone = waveState.flippedCount >= waveState.cards.length;

    stage.innerHTML = `
      <div class="panel" style="margin-bottom:14px;">
        <div class="music-round-top">
          <div class="chip-wrap">
            ${[
              { id: 'all', l: '🎲 全部光譜' },
              { id: 'classic', l: '🔥 經典爆笑' },
              { id: 'family', l: '👨‍👩‍👧 家庭日常' },
              { id: 'work', l: '💼 職場教室' }
            ].map((p) => `<button type="button" class="age-chip ${waveState.pack === p.id ? 'active' : ''}" data-wvpack="${p.id}">${p.l}</button>`).join('')}
          </div>
          <span class="badge-pill">團隊愛心：${'❤️'.repeat(Math.max(0, waveState.hearts))}${'🖤'.repeat(Math.max(0, 3 - waveState.hearts))}</span>
        </div>

        <div class="wave-spectrum-banner">
          <div class="wave-end low"><span>1 分（極低）</span><strong>${escapeHtml(spec.low)}</strong></div>
          <div class="wave-arrow">⇄</div>
          <div class="wave-end high"><span>100 分（極高）</span><strong>${escapeHtml(spec.high)}</strong></div>
        </div>
        <small style="display:block;text-align:center;color:var(--text-muted);margin-top:6px;">💡 ${escapeHtml(spec.hint)}</small>
        <div class="mode-btn-row" style="margin-top:10px;">
          <button type="button" class="btn btn-outline" id="btn-wv-next-spec">🎲 換一條光譜主題</button>
          <button type="button" class="btn btn-primary" id="btn-wv-redeal">🔀 重新抽秘密數字</button>
        </div>
      </div>

      <div class="responsive-2col">
        <div class="panel">
          <div class="panel-header">
            <h3>🔐 ① 每人私看 1～100 並寫例子</h3>
            <div class="mini-stepper">
              <button type="button" id="btn-wv-p-minus">−</button>
              <span>${waveState.playerCount} 人</span>
              <button type="button" id="btn-wv-p-plus">+</button>
            </div>
          </div>
          <p class="hint-note" style="margin:0 0 8px;">點自己座號偷看秘密數字（開房後每人直接在自己手機點自己座號看數字！），輸入對應例子後馬上蓋牌！</p>
          <div class="seat-grid">
            ${Array.from({ length: waveState.playerCount }, (_, i) => {
              const c = waveState.cards.find((x) => x.seat === i + 1);
              return `<button type="button" class="seat-btn ${waveState.viewingSeat === i + 1 ? 'active' : ''}" data-wvseat="${i + 1}">${c?.clue ? '✅ ' : ''}${i + 1} 號</button>`;
            }).join('')}
          </div>

          ${
            viewingCard
              ? `<div class="wink-secret-card" style="margin-top:12px;">
                  <span class="badge-pill">${viewingCard.seat} 號的秘密強度數字（絕不說出來！）</span>
                  <div class="wave-secret-num">${viewingCard.num}</div>
                  <form class="inline-add-form" id="form-wv-clue" style="width:100%;margin-top:8px;">
                    <input type="text" id="input-wv-clue" value="${escapeHtml(viewingCard.clue)}" placeholder="寫下符合 ${viewingCard.num} 分的例子（如：香菜冰）" maxlength="24" required />
                    <button type="submit" class="btn btn-sm btn-primary">🔒 存入並蓋牌</button>
                  </form>
                  <button type="button" class="btn btn-ghost btn-sm" id="btn-wv-hide" style="margin-top:6px;">🙈 只看不填，先蓋牌</button>
                </div>`
              : ''
          }
        </div>

        <div class="panel">
          <div class="panel-header">
            <h3>↕️ ② 全場吵架排隊（由小 1 → 大 100）</h3>
            <span class="badge-pill">已翻 ${waveState.flippedCount} / ${waveState.cards.length}</span>
          </div>
          <p class="hint-note" style="margin:0 0 8px;">用 ▲▼ 把大家的例子從「最靠近 1 分」排到「最靠近 100 分」，排好就逐張翻牌驗證！</p>
          <div class="wave-order-list">
            ${waveState.cards
              .map(
                (c, idx) => `
              <div class="wave-order-row ${c.revealed ? 'revealed' : ''}">
                <div class="wave-order-left">
                  <span class="badge-pill">#${idx + 1}</span>
                  <div>
                    <strong>${escapeHtml(c.name)}：${c.clue ? `「${escapeHtml(c.clue)}」` : '<small style="color:var(--text-muted)">（口頭說明或尚未填例子）</small>'}</strong>
                  </div>
                </div>
                <div class="wave-order-right">
                  ${
                    c.revealed
                      ? `<span class="wave-revealed-pill">${c.num} 分</span>`
                      : `<button type="button" class="chip-btn" data-wvup="${idx}" ${idx === 0 || waveState.flippedCount > 0 ? 'disabled' : ''}>▲</button>
                         <button type="button" class="chip-btn" data-wvdown="${idx}" ${idx === waveState.cards.length - 1 || waveState.flippedCount > 0 ? 'disabled' : ''}>▼</button>`
                  }
                </div>
              </div>`
              )
              .join('')}
          </div>
          <button type="button" class="btn btn-accent btn-lg btn-block" id="btn-wv-flip" style="margin-top:12px;" ${allDone ? 'disabled' : ''}>
            ${allDone ? (waveState.hearts > 0 ? '🎉 全隊默契通關！' : '💔 愛心歸零！再來挑戰！') : `🃏 翻開第 ${waveState.flippedCount + 1} 張驗證順序！`}
          </button>
        </div>
      </div>
    `;

    stage.querySelectorAll('[data-wvpack]').forEach((b) => {
      b.addEventListener('click', () => { soundFX.click(); waveState.pack = b.dataset.wvpack; waveState.spectrumIdx = 0; renderWaveStage(); });
    });
    $('btn-wv-next-spec')?.addEventListener('click', () => { soundFX.click(); waveState.spectrumIdx += 1; renderWaveStage(); });
    $('btn-wv-redeal')?.addEventListener('click', () => {
      soundFX.flip();
      if (activeRooms.wave) {
        activeRooms.wave.round += 1;
        refreshWaveRoomBar();
        dealWaveRound(activeRooms.wave.seed + activeRooms.wave.round * 29);
      } else {
        dealWaveRound();
      }
    });
    $('btn-wv-p-minus')?.addEventListener('click', () => {
      if (waveState.playerCount <= 2) return;
      soundFX.click();
      waveState.playerCount -= 1;
      dealWaveRound();
    });
    $('btn-wv-p-plus')?.addEventListener('click', () => {
      if (waveState.playerCount >= 12) return;
      soundFX.click();
      waveState.playerCount += 1;
      dealWaveRound();
    });
    stage.querySelectorAll('[data-wvseat]').forEach((b) => {
      b.addEventListener('click', () => {
        soundFX.flip();
        const s = Number(b.dataset.wvseat);
        waveState.viewingSeat = waveState.viewingSeat === s ? null : s;
        renderWaveStage();
      });
    });
    $('btn-wv-hide')?.addEventListener('click', () => { soundFX.hideCard(); waveState.viewingSeat = null; renderWaveStage(); });
    $('form-wv-clue')?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!viewingCard) return;
      viewingCard.clue = $('input-wv-clue').value.trim();
      waveState.viewingSeat = null;
      soundFX.hideCard();
      renderWaveStage();
    });
    stage.querySelectorAll('[data-wvup]').forEach((b) => {
      b.addEventListener('click', () => {
        const i = Number(b.dataset.wvup);
        if (i <= 0) return;
        soundFX.click();
        [waveState.cards[i - 1], waveState.cards[i]] = [waveState.cards[i], waveState.cards[i - 1]];
        renderWaveStage();
      });
    });
    stage.querySelectorAll('[data-wvdown]').forEach((b) => {
      b.addEventListener('click', () => {
        const i = Number(b.dataset.wvdown);
        if (i >= waveState.cards.length - 1) return;
        soundFX.click();
        [waveState.cards[i], waveState.cards[i + 1]] = [waveState.cards[i + 1], waveState.cards[i]];
        renderWaveStage();
      });
    });
    $('btn-wv-flip')?.addEventListener('click', () => {
      const idx = waveState.flippedCount;
      if (idx >= waveState.cards.length) return;
      const cur = waveState.cards[idx];
      cur.revealed = true;
      waveState.flippedCount += 1;
      const prevMax = idx > 0 ? Math.max(...waveState.cards.slice(0, idx).map((x) => x.num)) : 0;
      if (cur.num < prevMax) {
        waveState.hearts = Math.max(0, waveState.hearts - 1);
        waveState.mistakes += 1;
        soundFX.no();
        showToast(`😱 翻出 ${cur.num} 分比前面小！團隊扣 1 顆愛心！`);
      } else {
        soundFX.hint();
      }
      if (waveState.flippedCount >= waveState.cards.length) {
        if (waveState.hearts > 0) { soundFX.win(); triggerConfetti(100); showToast('🎉 太神啦！全隊價值觀超同頻過關！'); }
        else { soundFX.boom(); showToast('💔 愛心歸零！大家的價值觀完全是平行宇宙啊！'); }
      }
      renderWaveStage();
    });
  }

  let refreshWaveRoomBar = () => {};
  function setupWave() {
    refreshWaveRoomBar = () =>
      renderRoomBar('wave', 'wave-room-bar', {
        getCreateOpts: () => ({ playerCount: waveState.playerCount, modeOpt: 0 }),
        onRoundChange: (r) => { waveState.spectrumIdx = r.round - 1; dealWaveRound(r.seed + r.round * 29); }
      });
    refreshWaveRoomBar();
    dealWaveRound();
  }

  /* ==========================================================================
   * 9. 🎨 畫畫接力（傳畫本）＆ 你畫我猜（觸控 Canvas 畫板）
   * ========================================================================== */
  const DRAW_COLORS = ['#1e1b4b', '#ef4444', '#f97316', '#eab308', '#16a34a', '#2563eb', '#9333ea', '#ec4899'];

  const drawState = {
    mode: 'relay', // relay | pictionary
    playerCount: 5,
    // 畫畫接力狀態
    relayPhase: 'setup', // setup | play | replay
    relayStep: 0, // 0 = 輸入題目, 1 = 畫圖, 2 = 猜字, 3 = 畫圖...
    relayChain: [], // { type: 'text' | 'image', author, content }
    replayIdx: 0,
    // 你畫我猜狀態
    picPack: 'funny',
    picIdx: 0,
    picWordHidden: true,
    picSeconds: 60,
    picTimerId: null,
    picScores: [
      { name: '1 號', score: 0 },
      { name: '2 號', score: 0 },
      { name: '3 號', score: 0 },
      { name: '4 號', score: 0 }
    ],
    // 畫筆設定
    color: '#1e1b4b',
    size: 6,
    eraser: false
  };

  let activeCanvas = null;
  let canvasHistory = [];

  function stopDrawTimer() {
    if (drawState.picTimerId) { clearInterval(drawState.picTimerId); drawState.picTimerId = null; }
  }

  function bindCanvasDrawing(canvasId) {
    const canvas = $(canvasId);
    if (!canvas) return;
    activeCanvas = canvas;
    canvasHistory = [];
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width || 420));
    const h = Math.round(w * 0.68);
    canvas.width = w;
    canvas.height = h;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    canvasHistory.push(canvas.toDataURL('image/png'));

    let drawing = false;
    const getPos = (e) => {
      const r = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / r.width) * canvas.width,
        y: ((e.clientY - r.top) / r.height) * canvas.height
      };
    };

    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      canvas.setPointerCapture?.(e.pointerId);
      drawing = true;
      const p = getPos(e);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.strokeStyle = drawState.eraser ? '#ffffff' : drawState.color;
      ctx.lineWidth = drawState.eraser ? drawState.size * 3 : drawState.size;
      ctx.lineTo(p.x + 0.1, p.y + 0.1);
      ctx.stroke();
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      e.preventDefault();
      const p = getPos(e);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    });
    const endDraw = () => {
      if (!drawing) return;
      drawing = false;
      ctx.closePath();
      if (canvasHistory.length > 20) canvasHistory.shift();
      canvasHistory.push(canvas.toDataURL('image/png'));
    };
    canvas.addEventListener('pointerup', endDraw);
    canvas.addEventListener('pointercancel', endDraw);
  }

  function renderPaletteHtml() {
    return `
      <div class="draw-toolbar">
        <div class="draw-colors">
          ${DRAW_COLORS.map((c) => `<button type="button" class="color-dot ${!drawState.eraser && drawState.color === c ? 'active' : ''}" data-dcol="${c}" style="background:${c};" aria-label="選色"></button>`).join('')}
        </div>
        <div class="draw-tools-right">
          <button type="button" class="chip-btn ${drawState.size === 4 ? 'accent-chip' : ''}" data-dsize="4">細</button>
          <button type="button" class="chip-btn ${drawState.size === 7 ? 'accent-chip' : ''}" data-dsize="7">中</button>
          <button type="button" class="chip-btn ${drawState.size === 14 ? 'accent-chip' : ''}" data-dsize="14">粗</button>
          <button type="button" class="chip-btn ${drawState.eraser ? 'accent-chip' : ''}" id="btn-draw-eraser">🧽 橡皮擦</button>
          <button type="button" class="chip-btn" id="btn-draw-undo">↩️ 復原</button>
          <button type="button" class="chip-btn" id="btn-draw-clear">🗑️ 清空</button>
        </div>
      </div>
    `;
  }

  function bindPaletteEvents(stage) {
    stage.querySelectorAll('[data-dcol]').forEach((b) => {
      b.addEventListener('click', () => {
        drawState.color = b.dataset.dcol;
        drawState.eraser = false;
        stage.querySelectorAll('[data-dcol]').forEach((x) => x.classList.toggle('active', x === b));
        $('btn-draw-eraser')?.classList.remove('accent-chip');
      });
    });
    stage.querySelectorAll('[data-dsize]').forEach((b) => {
      b.addEventListener('click', () => {
        drawState.size = Number(b.dataset.dsize);
        stage.querySelectorAll('[data-dsize]').forEach((x) => x.classList.toggle('accent-chip', x === b));
      });
    });
    $('btn-draw-eraser')?.addEventListener('click', () => {
      drawState.eraser = !drawState.eraser;
      $('btn-draw-eraser').classList.toggle('accent-chip', drawState.eraser);
    });
    $('btn-draw-undo')?.addEventListener('click', () => {
      if (!activeCanvas || canvasHistory.length <= 1) return;
      canvasHistory.pop();
      const prev = canvasHistory[canvasHistory.length - 1];
      const img = new Image();
      img.onload = () => {
        const ctx = activeCanvas.getContext('2d');
        ctx.clearRect(0, 0, activeCanvas.width, activeCanvas.height);
        ctx.drawImage(img, 0, 0);
      };
      img.src = prev;
    });
    $('btn-draw-clear')?.addEventListener('click', () => {
      if (!activeCanvas) return;
      const ctx = activeCanvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, activeCanvas.width, activeCanvas.height);
      canvasHistory.push(activeCanvas.toDataURL('image/png'));
    });
  }

  function renderDrawStage() {
    const stage = $('stage-draw');
    if (!stage) return;

    const picPool = DRAW_PROMPTS.filter((p) => p.pack === drawState.picPack);
    const curPic = picPool[drawState.picIdx % picPool.length] || DRAW_PROMPTS[0];

    stage.innerHTML = `
      <div class="segmented segmented-lg" id="dr-mode-tabs">
        <button type="button" class="${drawState.mode === 'relay' ? 'active' : ''}" data-drmode="relay">🎨 畫畫接力（傳畫本回放）</button>
        <button type="button" class="${drawState.mode === 'pictionary' ? 'active' : ''}" data-drmode="pictionary">🖌️ 你畫我猜（同桌快猜）</button>
      </div>

      ${
        drawState.mode === 'relay'
          ? drawState.relayPhase === 'setup'
            ? `
            <div class="panel">
              <div class="panel-header">
                <h3>🎨 畫畫接力（單機傳畫本）</h3>
                <div class="mini-stepper">
                  <button type="button" id="btn-dr-p-minus">−</button>
                  <span>${drawState.playerCount} 棒</span>
                  <button type="button" id="btn-dr-p-plus">+</button>
                </div>
              </div>
              <p class="hint-note" style="margin:0 0 12px;">第 1 棒先寫（或抽）一句爆笑題目 → 第 2 棒看字畫畫 → 第 3 棒只看圖猜一句話 → 一路傳到最後一棒，再一頁頁投影片回放整條走鐘崩壞史！</p>
              <button type="button" class="btn btn-primary btn-lg btn-block" id="btn-dr-start-relay">🚀 開始 ${drawState.playerCount} 棒畫畫接力！</button>
            </div>`
            : drawState.relayPhase === 'play'
            ? (() => {
                const step = drawState.relayStep;
                const isDrawTurn = step % 2 === 1;
                const prev = drawState.relayChain[drawState.relayChain.length - 1];
                return `
                  <div class="panel">
                    <div class="music-round-top">
                      <span class="badge-pill">目前輪到：<strong>第 ${step + 1} / ${drawState.playerCount} 棒</strong></span>
                      <span class="badge-pill">${step === 0 ? '✍️ 出第一棒題目' : isDrawTurn ? '🎨 看文字畫出來' : '🤔 看圖猜一句話'}</span>
                    </div>
                    ${
                      step === 0
                        ? `<div class="sync-prompt-box" style="margin-bottom:12px;">
                            <strong>✍️ 第 1 棒請輸入一句超好笑題目（或按隨機抽梗）</strong>
                            <form class="music-guess-form" id="form-dr-seed" style="margin-top:10px;">
                              <input type="text" id="input-dr-seed" class="action-input" placeholder="例如：穿芭蕾舞裙的暴龍" maxlength="28" required />
                              <button type="submit" class="btn btn-primary">🔒 送出傳給第 2 棒</button>
                            </form>
                            <button type="button" class="btn btn-outline btn-sm" id="btn-dr-rand-seed" style="margin-top:8px;">🎲 幫我抽一句爆笑題目</button>
                          </div>`
                        : isDrawTurn
                        ? `<div class="relay-clue-banner">請畫出這句話（別被別人看到喔！）：<strong>「${escapeHtml(prev.content)}」</strong></div>
                           ${renderPaletteHtml()}
                           <div class="draw-canvas-wrap"><canvas id="relay-canvas"></canvas></div>
                           <button type="button" class="btn btn-primary btn-lg btn-block" id="btn-dr-submit-img" style="margin-top:10px;">
                             ${step + 1 >= drawState.playerCount ? '🎬 畫好了！立刻進入爆笑大回放！' : `✅ 畫好了！藏起來交給第 ${step + 2} 棒 →`}
                           </button>`
                        : `<div class="relay-clue-banner">👀 請看上一棒靈魂畫手的大作，猜猜他畫的是什麼！</div>
                           <div class="relay-img-preview"><img src="${prev.content}" alt="上一棒畫作" /></div>
                           <form class="music-guess-form" id="form-dr-guess" style="margin-top:10px;">
                             <input type="text" id="input-dr-guess" class="action-input" placeholder="輸入你猜的一句話…" maxlength="28" required />
                             <button type="submit" class="btn btn-primary">${step + 1 >= drawState.playerCount ? '🎬 送出看大回放！' : `🔒 交給第 ${step + 2} 棒`}</button>
                           </form>`
                    }
                  </div>`;
              })()
            : `
            <div class="panel">
              <div class="panel-header">
                <h3>🎬 畫畫接力爆笑崩壞史大回放！</h3>
                <button type="button" class="btn btn-sm btn-primary" id="btn-dr-restart">🔁 再玩一輪</button>
              </div>
              <div class="relay-gallery">
                ${drawState.relayChain
                  .map(
                    (entry, idx) => `
                  <div class="relay-slide">
                    <span class="badge-pill">第 ${idx + 1} 棒（${entry.type === 'text' ? (idx === 0 ? '🎯 原始題目' : '💬 猜測結果') : '🎨 靈魂畫作'}）</span>
                    ${
                      entry.type === 'text'
                        ? `<div class="relay-slide-text">「${escapeHtml(entry.content)}」</div>`
                        : `<img src="${entry.content}" alt="第 ${idx + 1} 棒畫作" class="relay-slide-img" />`
                    }
                  </div>`
                  )
                  .join('')}
              </div>
            </div>`
          : `
        <div class="responsive-2col">
          <div class="panel">
            <div class="music-round-top">
              <div class="chip-wrap">
                ${[
                  { id: 'funny', l: '🤣 爆笑組合' },
                  { id: 'food', l: '🧋 台灣美食' },
                  { id: 'life', l: '🦁 動物日常' }
                ].map((p) => `<button type="button" class="age-chip ${drawState.picPack === p.id ? 'active' : ''}" data-picpack="${p.id}">${p.l}</button>`).join('')}
              </div>
              <span class="badge-pill" id="pic-clock-pill">⏱️ ${drawState.picSeconds} 秒</span>
            </div>
            <div class="host-secret-card" style="margin-bottom:10px;">
              <div class="panel-header" style="margin-bottom:4px;">
                <strong>🎨 出題者題目卡（不能寫字喔！）</strong>
                <div style="display:flex;gap:6px;">
                  <button type="button" class="chip-btn" id="btn-pic-peek">${drawState.picWordHidden ? '👁️ 偷看題目' : '🙈 蓋住題目'}</button>
                  <button type="button" class="chip-btn" id="btn-pic-next">🎲 換題</button>
                </div>
              </div>
              <div class="host-secret-body">${drawState.picWordHidden ? '🔒 已蓋牌防同桌偷看（畫手點右上角偷看）' : `🎯 本題請畫：<strong style="font-size:1.25rem;color:var(--primary);">${escapeHtml(curPic.text)}</strong>`}</div>
            </div>
            ${renderPaletteHtml()}
            <div class="draw-canvas-wrap"><canvas id="pic-canvas"></canvas></div>
            <div class="mode-btn-row" style="margin-top:10px;">
              <button type="button" class="btn btn-primary" id="btn-pic-timer">${drawState.picTimerId ? '⏸️ 暫停倒數' : '⏱️ 開始 60 秒計時'}</button>
              <button type="button" class="btn btn-accent" id="btn-pic-solved">🎉 猜中啦！換下一題</button>
            </div>
          </div>

          <div class="panel">
            <div class="panel-header">
              <h3>🏆 同桌搶猜記分板</h3>
              <div class="mini-stepper">
                <button type="button" id="btn-pic-p-minus">−</button>
                <span>${drawState.picScores.length} 人</span>
                <button type="button" id="btn-pic-p-plus">+</button>
              </div>
            </div>
            <div class="scoreboard-grid">
              ${drawState.picScores
                .map(
                  (p, i) => `
                <div class="score-team-card">
                  <input type="text" value="${escapeHtml(p.name)}" data-picname="${i}" maxlength="10" />
                  <div class="score-team-bottom">
                    <span class="score-val">${p.score} 分</span>
                    <button type="button" class="btn btn-sm btn-primary" data-picadd="${i}">+1 分</button>
                  </div>
                </div>`
                )
                .join('')}
            </div>
          </div>
        </div>`
      }
    `;

    stage.querySelectorAll('[data-drmode]').forEach((b) => {
      b.addEventListener('click', () => { soundFX.click(); stopDrawTimer(); drawState.mode = b.dataset.drmode; renderDrawStage(); });
    });

    if (drawState.mode === 'relay') {
      if (drawState.relayPhase === 'setup') {
        $('btn-dr-p-minus')?.addEventListener('click', () => { if (drawState.playerCount > 3) { soundFX.click(); drawState.playerCount -= 1; renderDrawStage(); } });
        $('btn-dr-p-plus')?.addEventListener('click', () => { if (drawState.playerCount < 10) { soundFX.click(); drawState.playerCount += 1; renderDrawStage(); } });
        $('btn-dr-start-relay')?.addEventListener('click', () => {
          soundFX.flip();
          drawState.relayPhase = 'play';
          drawState.relayStep = 0;
          drawState.relayChain = [];
          renderDrawStage();
        });
      } else if (drawState.relayPhase === 'play') {
        if (drawState.relayStep === 0) {
          $('btn-dr-rand-seed')?.addEventListener('click', () => {
            soundFX.click();
            const pick = DRAW_PROMPTS[Math.floor(Math.random() * DRAW_PROMPTS.length)];
            $('input-dr-seed').value = pick.text;
          });
          $('form-dr-seed')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const txt = $('input-dr-seed').value.trim();
            if (!txt) return;
            drawState.relayChain.push({ type: 'text', content: txt });
            drawState.relayStep += 1;
            soundFX.flip();
            renderDrawStage();
          });
        } else if (drawState.relayStep % 2 === 1) {
          setTimeout(() => { bindCanvasDrawing('relay-canvas'); bindPaletteEvents(stage); }, 20);
          $('btn-dr-submit-img')?.addEventListener('click', () => {
            const dataUrl = activeCanvas ? activeCanvas.toDataURL('image/png') : '';
            drawState.relayChain.push({ type: 'image', content: dataUrl });
            drawState.relayStep += 1;
            if (drawState.relayStep >= drawState.playerCount) {
              drawState.relayPhase = 'replay';
              soundFX.win();
              triggerConfetti(90);
            } else {
              soundFX.flip();
            }
            renderDrawStage();
          });
        } else {
          $('form-dr-guess')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const txt = $('input-dr-guess').value.trim();
            if (!txt) return;
            drawState.relayChain.push({ type: 'text', content: txt });
            drawState.relayStep += 1;
            if (drawState.relayStep >= drawState.playerCount) {
              drawState.relayPhase = 'replay';
              soundFX.win();
              triggerConfetti(90);
            } else {
              soundFX.flip();
            }
            renderDrawStage();
          });
        }
      } else {
        $('btn-dr-restart')?.addEventListener('click', () => {
          soundFX.click();
          drawState.relayPhase = 'setup';
          drawState.relayChain = [];
          renderDrawStage();
        });
      }
    } else {
      setTimeout(() => { bindCanvasDrawing('pic-canvas'); bindPaletteEvents(stage); }, 20);
      stage.querySelectorAll('[data-picpack]').forEach((b) => {
        b.addEventListener('click', () => { soundFX.click(); drawState.picPack = b.dataset.picpack; drawState.picIdx = 0; drawState.picWordHidden = true; renderDrawStage(); });
      });
      $('btn-pic-peek')?.addEventListener('click', () => { soundFX.flip(); drawState.picWordHidden = !drawState.picWordHidden; renderDrawStage(); });
      $('btn-pic-next')?.addEventListener('click', () => { soundFX.click(); stopDrawTimer(); drawState.picIdx += 1; drawState.picSeconds = 60; drawState.picWordHidden = true; renderDrawStage(); });
      $('btn-pic-solved')?.addEventListener('click', () => {
        soundFX.win();
        triggerConfetti(60);
        stopDrawTimer();
        showToast('🎉 答對啦！快幫右側答對的玩家按 ＋1 分！');
        drawState.picIdx += 1;
        drawState.picSeconds = 60;
        drawState.picWordHidden = true;
        renderDrawStage();
      });
      $('btn-pic-timer')?.addEventListener('click', () => {
        soundFX.unlock();
        if (drawState.picTimerId) { stopDrawTimer(); renderDrawStage(); return; }
        if (drawState.picSeconds <= 0) drawState.picSeconds = 60;
        drawState.picTimerId = setInterval(() => {
          drawState.picSeconds -= 1;
          const p = $('pic-clock-pill');
          if (p) p.textContent = `⏱️ ${drawState.picSeconds} 秒`;
          if (drawState.picSeconds <= 0) {
            stopDrawTimer();
            soundFX.timeUp();
            showToast(`⏱️ 時間到！這題答案是「${curPic.text}」！`);
            drawState.picWordHidden = false;
            renderDrawStage();
          } else if (drawState.picSeconds <= 5) {
            soundFX.countdownPulse(drawState.picSeconds);
          }
        }, 1000);
        renderDrawStage();
      });
      stage.querySelectorAll('[data-picadd]').forEach((b) => {
        b.addEventListener('click', () => { soundFX.win(); drawState.picScores[Number(b.dataset.picadd)].score += 1; renderDrawStage(); });
      });
      stage.querySelectorAll('[data-picname]').forEach((inp) => {
        inp.addEventListener('input', () => { drawState.picScores[Number(inp.dataset.picname)].name = inp.value; });
      });
      $('btn-pic-p-minus')?.addEventListener('click', () => { if (drawState.picScores.length > 2) { soundFX.click(); drawState.picScores.pop(); renderDrawStage(); } });
      $('btn-pic-p-plus')?.addEventListener('click', () => { if (drawState.picScores.length < 12) { soundFX.click(); drawState.picScores.push({ name: `${drawState.picScores.length + 1} 號`, score: 0 }); renderDrawStage(); } });
    }
  }

  let refreshDrawRoomBar = () => {};
  function setupDraw() {
    refreshDrawRoomBar = () =>
      renderRoomBar('draw', 'draw-room-bar', {
        getCreateOpts: () => ({ playerCount: drawState.playerCount, modeOpt: drawState.mode === 'relay' ? 0 : 1 }),
        onRoundChange: (r) => { drawState.picIdx = r.round - 1; renderDrawStage(); }
      });
    refreshDrawRoomBar();
    renderDrawStage();
  }

  /* ==========================================================================
   * 10. 🤥 唬爛研究所（冷知識掰假答案投票）
   * ========================================================================== */
  const bluffState = {
    pack: 'all',
    deck: [],
    idx: 0,
    includeBotLie: true,
    players: [
      { name: '1 號玩家', score: 0 },
      { name: '2 號玩家', score: 0 },
      { name: '3 號玩家', score: 0 },
      { name: '4 號玩家', score: 0 }
    ],
    phase: 'write', // write | vote | reveal
    writeTurn: 0,
    lies: [], // { authorIdx, authorName, text }
    options: [], // shuffled { id, text, isTruth, authorIdx, authorName, voters: [] }
    voteTurn: 0
  };

  function buildBluffDeck(seedOverride = null) {
    const raw = bluffState.pack === 'all' ? BLUFF_QUESTIONS : BLUFF_QUESTIONS.filter((q) => q.pack === bluffState.pack);
    bluffState.deck = seedOverride !== null ? seededShuffle(raw, seedOverride, 91) : [...raw].sort(() => Math.random() - 0.5);
    bluffState.idx = 0;
    resetBluffRound();
  }

  function resetBluffRound() {
    bluffState.phase = 'write';
    bluffState.writeTurn = 0;
    bluffState.lies = [];
    bluffState.options = [];
    bluffState.voteTurn = 0;
    renderBluffStage();
  }

  function renderBluffStage() {
    const stage = $('stage-bluff');
    if (!stage) return;
    if (!bluffState.deck.length) buildBluffDeck();
    const q = bluffState.deck[bluffState.idx % bluffState.deck.length];

    stage.innerHTML = `
      <div class="responsive-2col">
        <div class="panel">
          <div class="music-round-top">
            <span class="badge-pill">${escapeHtml(q.packLabel)}</span>
            <span class="badge-pill">第 ${bluffState.idx + 1} / ${bluffState.deck.length} 題</span>
            <button type="button" class="chip-btn" id="btn-bf-skip">🎲 換一題</button>
          </div>

          <div class="soup-surface-box" style="margin-bottom:12px;">
            <small>🧠 冷知識題目</small>
            <p style="font-size:1.12rem;font-weight:900;">${escapeHtml(q.q)}</p>
          </div>

          ${
            bluffState.phase === 'write'
              ? (() => {
                  const p = bluffState.players[bluffState.writeTurn];
                  return `
                  <div class="panel" style="background:var(--surface-soft);">
                    <strong>✍️ 輪到【${escapeHtml(p.name)}】秘密掰一個超像真的假答案！</strong>
                    <small style="display:block;color:var(--text-muted);margin:4px 0 10px;">（已收集 ${bluffState.lies.length} / ${bluffState.players.length} 份唬爛，輸入完自動隱藏交給下一位）</small>
                    <form class="action-form-stack" id="form-bf-lie">
                      <input type="text" id="input-bf-lie" class="action-input" placeholder="掰一個一本正經的假答案…" maxlength="50" required />
                      <div class="mode-btn-row">
                        <button type="submit" class="btn btn-primary">🔒 送出我的唬爛</button>
                        ${bluffState.lies.length >= 1 ? '<button type="button" class="btn btn-accent" id="btn-bf-go-vote">🗳️ 直接進匿名投票 →</button>' : ''}
                      </div>
                    </form>
                  </div>`;
                })()
              : bluffState.phase === 'vote'
              ? (() => {
                  const voter = bluffState.players[bluffState.voteTurn];
                  return `
                  <div>
                    <div class="relay-clue-banner">🗳️ 輪到【${escapeHtml(voter.name)}】投票！以下哪一個才是真正答案？</div>
                    <div class="bluff-options-list">
                      ${bluffState.options
                        .map((opt, oi) => {
                          const isMine = opt.authorIdx === bluffState.voteTurn;
                          return `<button type="button" class="bluff-opt-card" data-bfvote="${oi}" ${isMine ? 'disabled' : ''}>
                            <span class="badge-pill">${String.fromCharCode(65 + oi)}</span>
                            <span>${escapeHtml(opt.text)} ${isMine ? '<small>（你自己寫的，不能投喔）</small>' : ''}</span>
                          </button>`;
                        })
                        .join('')}
                    </div>
                  </div>`;
                })()
              : `
              <div class="emoji-reveal-card">
                <span class="badge-pill">💡 真正的冷知識正解！</span>
                <div class="emoji-reveal-answer" style="font-size:1.3rem;">${escapeHtml(q.truth)}</div>
                <p class="emoji-reveal-explain">${escapeHtml(q.explain)}</p>
              </div>
              <div class="mini-log-list" style="margin-top:12px;">
                ${bluffState.options
                  .map(
                    (opt) => `
                  <div class="mini-log-item" style="${opt.isTruth ? 'border:2px solid var(--success);' : ''}">
                    <div>
                      <strong>${opt.isTruth ? '✅ 正解' : `🤥 ${escapeHtml(opt.authorName)} 掰的`}：</strong>${escapeHtml(opt.text)}
                    </div>
                    <span class="badge-pill">${opt.voters.length ? `${opt.voters.join('、')} 選了` : '沒人上當'}</span>
                  </div>`
                  )
                  .join('')}
              </div>
              <button type="button" class="btn btn-primary btn-lg btn-block" id="btn-bf-next" style="margin-top:12px;">下一題冷知識 ⏭️</button>`
          }
        </div>

        <div>
          <div class="panel">
            <div class="panel-header"><h3>🗂️ 冷知識主題包</h3></div>
            <div class="chip-wrap" style="margin-bottom:10px;">
              ${[
                { id: 'all', l: '🎲 綜合全開' },
                { id: 'taiwan', l: '🇹🇼 台灣冷知識' },
                { id: 'world', l: '🌍 世界冷知識' },
                { id: 'tech', l: '💻 科技品牌' }
              ].map((p) => `<button type="button" class="age-chip ${bluffState.pack === p.id ? 'active' : ''}" data-bfpack="${p.id}">${p.l}</button>`).join('')}
            </div>
            <label class="toggle-row">
              <div><strong>🤖 加入 1 個電腦亂入假答案</strong><small>2～3 人玩也超刺激不容易猜中！</small></div>
              <input type="checkbox" id="chk-bf-bot" ${bluffState.includeBotLie ? 'checked' : ''} />
              <span class="toggle-switch"></span>
            </label>
          </div>

          <div class="panel">
            <div class="panel-header">
              <h3>🏆 唬爛王積分板（抓真相+2・騙人+1）</h3>
              <div class="mini-stepper">
                <button type="button" id="btn-bf-p-minus">−</button>
                <span>${bluffState.players.length} 人</span>
                <button type="button" id="btn-bf-p-plus">+</button>
              </div>
            </div>
            <div class="scoreboard-grid">
              ${bluffState.players
                .map(
                  (p, i) => `
                <div class="score-team-card">
                  <input type="text" value="${escapeHtml(p.name)}" data-bfname="${i}" maxlength="10" />
                  <div class="score-team-bottom"><span class="score-val">${p.score} 分</span></div>
                </div>`
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    const enterVotePhase = () => {
      const opts = [
        { text: q.truth, isTruth: true, authorIdx: -1, authorName: '真相', voters: [] },
        ...bluffState.lies.map((l) => ({ text: l.text, isTruth: false, authorIdx: l.authorIdx, authorName: l.authorName, voters: [] }))
      ];
      if (bluffState.includeBotLie && q.botLies?.length) {
        opts.push({ text: q.botLies[0], isTruth: false, authorIdx: -2, authorName: '🤖 電腦亂入', voters: [] });
      }
      bluffState.options = opts.sort(() => Math.random() - 0.5);
      bluffState.phase = 'vote';
      bluffState.voteTurn = 0;
      soundFX.flip();
      renderBluffStage();
    };

    $('form-bf-lie')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const txt = $('input-bf-lie').value.trim();
      if (!txt) return;
      const p = bluffState.players[bluffState.writeTurn];
      bluffState.lies.push({ authorIdx: bluffState.writeTurn, authorName: p.name, text: txt });
      bluffState.writeTurn += 1;
      soundFX.click();
      if (bluffState.writeTurn >= bluffState.players.length) {
        enterVotePhase();
      } else {
        renderBluffStage();
      }
    });

    $('btn-bf-go-vote')?.addEventListener('click', enterVotePhase);

    stage.querySelectorAll('[data-bfvote]').forEach((b) => {
      b.addEventListener('click', () => {
        const oi = Number(b.dataset.bfvote);
        const opt = bluffState.options[oi];
        const voter = bluffState.players[bluffState.voteTurn];
        opt.voters.push(voter.name);
        if (opt.isTruth) {
          voter.score += 2;
        } else if (opt.authorIdx >= 0) {
          bluffState.players[opt.authorIdx].score += 1;
        }
        bluffState.voteTurn += 1;
        soundFX.click();
        if (bluffState.voteTurn >= bluffState.players.length) {
          bluffState.phase = 'reveal';
          soundFX.win();
          triggerConfetti(75);
        }
        renderBluffStage();
      });
    });

    const nextQ = () => {
      soundFX.click();
      bluffState.idx = (bluffState.idx + 1) % bluffState.deck.length;
      if (activeRooms.bluff) { activeRooms.bluff.round = bluffState.idx + 1; refreshBluffRoomBar(); }
      resetBluffRound();
    };
    $('btn-bf-skip')?.addEventListener('click', nextQ);
    $('btn-bf-next')?.addEventListener('click', nextQ);

    stage.querySelectorAll('[data-bfpack]').forEach((b) => {
      b.addEventListener('click', () => { soundFX.click(); bluffState.pack = b.dataset.bfpack; buildBluffDeck(activeRooms.bluff ? activeRooms.bluff.seed : null); });
    });
    $('chk-bf-bot')?.addEventListener('change', (e) => { bluffState.includeBotLie = e.target.checked; });
    $('btn-bf-p-minus')?.addEventListener('click', () => { if (bluffState.players.length > 2) { soundFX.click(); bluffState.players.pop(); resetBluffRound(); } });
    $('btn-bf-p-plus')?.addEventListener('click', () => { if (bluffState.players.length < 12) { soundFX.click(); bluffState.players.push({ name: `${bluffState.players.length + 1} 號玩家`, score: 0 }); resetBluffRound(); } });
    stage.querySelectorAll('[data-bfname]').forEach((inp) => {
      inp.addEventListener('input', () => { bluffState.players[Number(inp.dataset.bfname)].name = inp.value; });
    });
  }

  let refreshBluffRoomBar = () => {};
  function setupBluff() {
    refreshBluffRoomBar = () =>
      renderRoomBar('bluff', 'bluff-room-bar', {
        getCreateOpts: () => ({ playerCount: bluffState.players.length, modeOpt: 0 }),
        onRoundChange: (r) => { bluffState.idx = (r.round - 1) % Math.max(1, bluffState.deck.length); resetBluffRound(); }
      });
    refreshBluffRoomBar();
    buildBluffDeck();
  }

  /* ==========================================================================
   * 11. 🎤 幹話擂台（神回覆兩兩匿名 PK ＋ 救命句 ＋ 雙倍魔王關）
   * ========================================================================== */
  const quipState = {
    pack: 'all',
    deck: [],
    idx: 0,
    bossRound: false,
    players: [
      { name: '1 號選手', score: 0 },
      { name: '2 號選手', score: 0 },
      { name: '3 號選手', score: 0 },
      { name: '4 號選手', score: 0 }
    ],
    fighterA: 0,
    fighterB: 1,
    phase: 'inputA', // inputA | inputB | battle | revealed
    ansA: '',
    ansB: '',
    usedLifeA: false,
    usedLifeB: false,
    swapped: false,
    votesLeft: 0,
    votesRight: 0
  };

  function buildQuipDeck(seedOverride = null) {
    const raw = quipState.pack === 'all' ? QUIP_PROMPTS : QUIP_PROMPTS.filter((p) => p.pack === quipState.pack);
    quipState.deck = seedOverride !== null ? seededShuffle(raw, seedOverride, 101) : [...raw].sort(() => Math.random() - 0.5);
    quipState.idx = 0;
    resetQuipBattle();
  }

  function resetQuipBattle() {
    quipState.phase = 'inputA';
    quipState.ansA = '';
    quipState.ansB = '';
    quipState.usedLifeA = false;
    quipState.usedLifeB = false;
    quipState.swapped = Math.random() < 0.5;
    quipState.votesLeft = 0;
    quipState.votesRight = 0;
    renderQuipStage();
  }

  function renderQuipStage() {
    const stage = $('stage-quip');
    if (!stage) return;
    if (!quipState.deck.length) buildQuipDeck();
    const prompt = quipState.deck[quipState.idx % quipState.deck.length];
    const pA = quipState.players[quipState.fighterA % quipState.players.length];
    const pB = quipState.players[quipState.fighterB % quipState.players.length];

    const leftCard = quipState.swapped
      ? { ans: quipState.ansB, who: pB, life: quipState.usedLifeB }
      : { ans: quipState.ansA, who: pA, life: quipState.usedLifeA };
    const rightCard = quipState.swapped
      ? { ans: quipState.ansA, who: pA, life: quipState.usedLifeA }
      : { ans: quipState.ansB, who: pB, life: quipState.usedLifeB };

    stage.innerHTML = `
      <div class="responsive-2col">
        <div class="panel">
          <div class="music-round-top">
            <span class="badge-pill">⚔️ ${escapeHtml(pA.name)} VS ${escapeHtml(pB.name)}</span>
            ${quipState.bossRound ? '<span class="badge-pill" style="color:var(--danger);">🔥 雙倍魔王關 ×2</span>' : ''}
            <button type="button" class="chip-btn" id="btn-qp-skip">🎲 換一題</button>
          </div>

          <div class="soup-surface-box" style="margin-bottom:12px;">
            <small>🎤 本輪幹話填空題</small>
            <p style="font-size:1.15rem;font-weight:900;">${escapeHtml(prompt.q)}</p>
          </div>

          ${
            quipState.phase === 'inputA' || quipState.phase === 'inputB'
              ? (() => {
                  const isA = quipState.phase === 'inputA';
                  const who = isA ? pA : pB;
                  return `
                  <div class="panel" style="background:var(--surface-soft);">
                    <strong>✍️ 輪到【${escapeHtml(who.name)}】秘密輸入神回覆！</strong>
                    <form class="action-form-stack" id="form-qp-ans" style="margin-top:8px;">
                      <input type="text" id="input-qp-ans" class="action-input" placeholder="寫下能讓全場笑翻的一句神回覆…" maxlength="50" required />
                      <div class="mode-btn-row">
                        <button type="submit" class="btn btn-primary">🔒 送出神回覆</button>
                        <button type="button" class="btn btn-outline" id="btn-qp-lifeline">🆘 救命句（拿半分）</button>
                      </div>
                    </form>
                  </div>`;
                })()
              : `
              <div class="quip-vs-grid">
                <div class="quip-battle-card">
                  <span class="badge-pill">${quipState.phase === 'revealed' ? `🎤 ${escapeHtml(leftCard.who.name)}` : '🅰️ 匿名神回覆 A'}</span>
                  <p class="quip-answer-text">「${escapeHtml(leftCard.ans)}」</p>
                  ${leftCard.life ? '<small style="color:var(--warning);">🆘 使用救命句</small>' : ''}
                  <button type="button" class="btn btn-primary btn-block" id="btn-qp-vote-l" ${quipState.phase === 'revealed' ? 'disabled' : ''}>😂 投這句更好笑（${quipState.votesLeft} 票）</button>
                </div>
                <div class="quip-battle-card">
                  <span class="badge-pill">${quipState.phase === 'revealed' ? `🎤 ${escapeHtml(rightCard.who.name)}` : '🅱️ 匿名神回覆 B'}</span>
                  <p class="quip-answer-text">「${escapeHtml(rightCard.ans)}」</p>
                  ${rightCard.life ? '<small style="color:var(--warning);">🆘 使用救命句</small>' : ''}
                  <button type="button" class="btn btn-accent btn-block" id="btn-qp-vote-r" ${quipState.phase === 'revealed' ? 'disabled' : ''}>🤣 投這句更好笑（${quipState.votesRight} 票）</button>
                </div>
              </div>
              ${
                quipState.phase === 'battle'
                  ? `<button type="button" class="btn btn-success-solid btn-lg btn-block" id="btn-qp-finish" style="margin-top:12px;">🏆 投票結束！揭曉作者並頒發幹話分！</button>`
                  : `<button type="button" class="btn btn-primary btn-lg btn-block" id="btn-qp-next" style="margin-top:12px;">下一對選手開戰 ⏭️</button>`
              }`
          }
        </div>

        <div>
          <div class="panel">
            <div class="panel-header"><h3>🗂️ 幹話主題包＆魔王關</h3></div>
            <div class="chip-wrap" style="margin-bottom:10px;">
              ${[
                { id: 'all', l: '🎲 綜合全開' },
                { id: 'family', l: '👨‍👩‍👧 全家神回覆' },
                { id: 'life', l: '😂 生活搞笑' },
                { id: 'work', l: '💼 職場學生' }
              ].map((p) => `<button type="button" class="age-chip ${quipState.pack === p.id ? 'active' : ''}" data-qppack="${p.id}">${p.l}</button>`).join('')}
            </div>
            <label class="toggle-row">
              <div><strong>🔥 雙倍魔王關模式（得分 ×2）</strong><small>最後幾輪開啟，隨時逆轉奪冠！</small></div>
              <input type="checkbox" id="chk-qp-boss" ${quipState.bossRound ? 'checked' : ''} />
              <span class="toggle-switch"></span>
            </label>
          </div>

          <div class="panel">
            <div class="panel-header">
              <h3>🏆 幹話之王排行榜</h3>
              <div class="mini-stepper">
                <button type="button" id="btn-qp-p-minus">−</button>
                <span>${quipState.players.length} 人</span>
                <button type="button" id="btn-qp-p-plus">+</button>
              </div>
            </div>
            <div class="scoreboard-grid">
              ${quipState.players
                .map(
                  (p, i) => `
                <div class="score-team-card">
                  <input type="text" value="${escapeHtml(p.name)}" data-qpname="${i}" maxlength="10" />
                  <div class="score-team-bottom"><span class="score-val">${p.score} 分</span></div>
                </div>`
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    $('form-qp-ans')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = $('input-qp-ans').value.trim();
      if (!val) return;
      soundFX.flip();
      if (quipState.phase === 'inputA') {
        quipState.ansA = val;
        quipState.phase = 'inputB';
      } else {
        quipState.ansB = val;
        quipState.phase = 'battle';
      }
      renderQuipStage();
    });

    $('btn-qp-lifeline')?.addEventListener('click', () => {
      soundFX.hint();
      if (quipState.phase === 'inputA') {
        quipState.ansA = prompt.lifeline;
        quipState.usedLifeA = true;
        quipState.phase = 'inputB';
      } else {
        quipState.ansB = prompt.lifeline;
        quipState.usedLifeB = true;
        quipState.phase = 'battle';
      }
      showToast('🆘 已套用系統爆笑救命句（獲勝得半分）！');
      renderQuipStage();
    });

    $('btn-qp-vote-l')?.addEventListener('click', () => { soundFX.click(); quipState.votesLeft += 1; renderQuipStage(); });
    $('btn-qp-vote-r')?.addEventListener('click', () => { soundFX.click(); quipState.votesRight += 1; renderQuipStage(); });

    $('btn-qp-finish')?.addEventListener('click', () => {
      quipState.phase = 'revealed';
      const mult = quipState.bossRound ? 2 : 1;
      if (quipState.votesLeft > quipState.votesRight) {
        const pts = Math.max(1, Math.round((leftCard.life ? 1 : 2) * mult));
        leftCard.who.score += pts;
        showToast(`🏆 ${leftCard.who.name} 奪得本輪幹話勝 ＋${pts} 分！`);
      } else if (quipState.votesRight > quipState.votesLeft) {
        const pts = Math.max(1, Math.round((rightCard.life ? 1 : 2) * mult));
        rightCard.who.score += pts;
        showToast(`🏆 ${rightCard.who.name} 奪得本輪幹話勝 ＋${pts} 分！`);
      } else {
        pA.score += 1;
        pB.score += 1;
        showToast('🤝 兩邊都超好笑平手！各加 1 分！');
      }
      soundFX.win();
      triggerConfetti(75);
      renderQuipStage();
    });

    const nextBattle = () => {
      soundFX.click();
      quipState.idx = (quipState.idx + 1) % quipState.deck.length;
      const n = quipState.players.length;
      quipState.fighterA = (quipState.fighterA + 1) % n;
      quipState.fighterB = (quipState.fighterA + 1) % n;
      if (activeRooms.quip) { activeRooms.quip.round = quipState.idx + 1; refreshQuipRoomBar(); }
      resetQuipBattle();
    };
    $('btn-qp-skip')?.addEventListener('click', nextBattle);
    $('btn-qp-next')?.addEventListener('click', nextBattle);

    stage.querySelectorAll('[data-qppack]').forEach((b) => {
      b.addEventListener('click', () => { soundFX.click(); quipState.pack = b.dataset.qppack; buildQuipDeck(activeRooms.quip ? activeRooms.quip.seed : null); });
    });
    $('chk-qp-boss')?.addEventListener('change', (e) => { quipState.bossRound = e.target.checked; renderQuipStage(); });
    $('btn-qp-p-minus')?.addEventListener('click', () => { if (quipState.players.length > 2) { soundFX.click(); quipState.players.pop(); resetQuipBattle(); } });
    $('btn-qp-p-plus')?.addEventListener('click', () => { if (quipState.players.length < 12) { soundFX.click(); quipState.players.push({ name: `${quipState.players.length + 1} 號選手`, score: 0 }); resetQuipBattle(); } });
    stage.querySelectorAll('[data-qpname]').forEach((inp) => {
      inp.addEventListener('input', () => { quipState.players[Number(inp.dataset.qpname)].name = inp.value; });
    });
  }

  let refreshQuipRoomBar = () => {};
  function setupQuip() {
    refreshQuipRoomBar = () =>
      renderRoomBar('quip', 'quip-room-bar', {
        getCreateOpts: () => ({ playerCount: quipState.players.length, modeOpt: 0 }),
        onRoundChange: (r) => { quipState.idx = (r.round - 1) % Math.max(1, quipState.deck.length); resetQuipBattle(); }
      });
    refreshQuipRoomBar();
    buildQuipDeck();
  }

  /* ==========================================================================
   * 12. 🎭 暗令（行為版誰是臥底：零伺服器房號發牌＋可疑標記＋臥底反殺猜暗令）
   * ========================================================================== */
  const anlingState = {
    playerCount: 6,
    seed: Math.floor(Math.random() * 65536),
    pair: ANLING_PAIRS[0],
    topicIdx: 0,
    spySeat: 1,
    viewingSeat: null,
    suspects: {}, // seat -> count
    eliminated: new Set(),
    spyComebackOpen: false,
    revealedAll: false
  };

  function dealAnlingRound(seedOverride = null) {
    const base = seedOverride !== null ? seedOverride : Math.floor(Math.random() * 65536);
    anlingState.seed = base;
    anlingState.pair = seededShuffle(ANLING_PAIRS, base, 111)[0];
    anlingState.spySeat = seededShuffle(Array.from({ length: anlingState.playerCount }, (_, i) => i + 1), base, 113)[0];
    anlingState.topicIdx = seededShuffle(Array.from({ length: ANLING_TOPICS.length }, (_, i) => i), base, 117)[0];
    anlingState.viewingSeat = null;
    anlingState.suspects = {};
    anlingState.eliminated = new Set();
    anlingState.spyComebackOpen = false;
    anlingState.revealedAll = false;
    renderAnlingStage();
  }

  function renderAnlingStage() {
    const stage = $('stage-anling');
    if (!stage) return;
    const topic = ANLING_TOPICS[anlingState.topicIdx % ANLING_TOPICS.length];
    const viewing = anlingState.viewingSeat;
    const myDirective = viewing !== null ? (viewing === anlingState.spySeat ? anlingState.pair.spy : anlingState.pair.crew) : '';

    stage.innerHTML = `
      <div class="responsive-2col">
        <div class="panel">
          <div class="panel-header">
            <h3>🎭 ① 領取你的秘密說話暗令</h3>
            <div class="mini-stepper">
              <button type="button" id="btn-al-p-minus">−</button>
              <span>${anlingState.playerCount} 人</span>
              <button type="button" id="btn-al-p-plus">+</button>
            </div>
          </div>
          <p class="hint-note" style="margin:0 0 8px;">全場 ${anlingState.playerCount - 1} 人拿同一條暗令，只有 1 位臥底暗令不一樣！點自己座號秘密看暗令（不會標示你是不是臥底，全靠觀察！）：</p>
          <div class="seat-grid">
            ${Array.from({ length: anlingState.playerCount }, (_, i) => `<button type="button" class="seat-btn ${viewing === i + 1 ? 'active' : ''}" data-alseat="${i + 1}">${i + 1} 號</button>`).join('')}
          </div>
          ${
            viewing !== null
              ? `<div class="wink-secret-card" style="margin-top:12px;">
                  <span class="badge-pill">🔐 ${viewing} 號玩家的秘密行為暗令</span>
                  <p style="font-size:1.18rem;font-weight:900;margin:10px 0;color:var(--primary);">${escapeHtml(myDirective)}</p>
                  <small>請自然地在聊天中執行這條規則，別太刻意被看出來！</small>
                  <button type="button" class="btn btn-outline btn-sm" id="btn-al-hide" style="margin-top:8px;">🙈 看完了！立刻蓋牌</button>
                </div>`
              : ''
          }
          <button type="button" class="btn btn-primary btn-block" id="btn-al-redeal" style="margin-top:12px;">🔀 重新洗牌發新暗令</button>
        </div>

        <div class="panel">
          <div class="panel-header">
            <h3>💬 ② 自由聊天＋抓誰演最假！</h3>
            <button type="button" class="chip-btn" id="btn-al-topic">🎲 換話題</button>
          </div>
          <div class="soup-surface-box" style="margin-bottom:12px;">
            <small>🗣️ 建議聊天話題</small>
            <p style="font-weight:900;">${escapeHtml(topic)}</p>
          </div>
          <p class="hint-note" style="margin:0 0 8px;">邊聽發言邊點「👀 可疑 +1」標記演技破綻；討論完直接點「🗳️ 放逐」抓出臥底！</p>
          <div class="result-roster">
            ${Array.from({ length: anlingState.playerCount }, (_, i) => {
              const s = i + 1;
              const out = anlingState.eliminated.has(s);
              const sus = anlingState.suspects[s] || 0;
              return `<div class="roster-row" style="${out ? 'opacity:0.45;text-decoration:line-through;' : ''}">
                <span><strong>${s} 號玩家</strong> ${sus > 0 ? `<span class="badge-pill">👀 ${sus}</span>` : ''}</span>
                <div style="display:flex;gap:6px;">
                  <button type="button" class="chip-btn" data-alsus="${s}" ${out ? 'disabled' : ''}>👀 可疑</button>
                  <button type="button" class="chip-btn accent-chip" data-alvote="${s}" ${out ? 'disabled' : ''}>🗳️ 放逐</button>
                </div>
              </div>`;
            }).join('')}
          </div>

          ${
            anlingState.spyComebackOpen && !anlingState.revealedAll
              ? (() => {
                  const decoys = seededShuffle(ANLING_PAIRS.filter((p) => p.crew !== anlingState.pair.crew), anlingState.seed, 129).slice(0, 3).map((p) => p.crew);
                  const choices = seededShuffle([anlingState.pair.crew, ...decoys], anlingState.seed, 131);
                  return `<div class="assassinate-box" style="margin-top:12px;">
                    <h4>⚡ 抓到臥底（${anlingState.spySeat} 號）！進入臥底最後反殺！</h4>
                    <p>臥底有 1 次翻盤機會：請猜出「好人陣營的秘密暗令」是哪一條？</p>
                    <div class="action-btn-stack" style="margin-top:8px;">
                      ${choices.map((c, ci) => `<button type="button" class="btn btn-outline" data-alguess="${ci}" data-alok="${c === anlingState.pair.crew ? '1' : '0'}">${escapeHtml(c)}</button>`).join('')}
                    </div>
                  </div>`;
                })()
              : ''
          }

          ${
            anlingState.revealedAll
              ? `<div class="emoji-reveal-card" style="margin-top:12px;">
                  <span class="badge-pill">🎭 暗令大揭曉</span>
                  <div class="emoji-reveal-answer">🕵️ 臥底是 ${anlingState.spySeat} 號玩家！</div>
                  <p class="emoji-reveal-explain">
                    <strong>🙂 好人暗令：</strong>${escapeHtml(anlingState.pair.crew)}<br/>
                    <strong>🕶️ 臥底暗令：</strong>${escapeHtml(anlingState.pair.spy)}
                  </p>
                </div>`
              : `<button type="button" class="btn btn-outline btn-block" id="btn-al-reveal" style="margin-top:10px;">🎭 直接揭曉本局暗令與臥底</button>`
          }
        </div>
      </div>
    `;

    $('btn-al-p-minus')?.addEventListener('click', () => { if (anlingState.playerCount > 4) { soundFX.click(); anlingState.playerCount -= 1; dealAnlingRound(); } });
    $('btn-al-p-plus')?.addEventListener('click', () => { if (anlingState.playerCount < 12) { soundFX.click(); anlingState.playerCount += 1; dealAnlingRound(); } });
    stage.querySelectorAll('[data-alseat]').forEach((b) => {
      b.addEventListener('click', () => {
        soundFX.flip();
        const s = Number(b.dataset.alseat);
        anlingState.viewingSeat = anlingState.viewingSeat === s ? null : s;
        renderAnlingStage();
      });
    });
    $('btn-al-hide')?.addEventListener('click', () => { soundFX.hideCard(); anlingState.viewingSeat = null; renderAnlingStage(); });
    $('btn-al-redeal')?.addEventListener('click', () => {
      soundFX.flip();
      if (activeRooms.anling) { activeRooms.anling.round += 1; refreshAnlingRoomBar(); dealAnlingRound(activeRooms.anling.seed + activeRooms.anling.round * 53); }
      else dealAnlingRound();
    });
    $('btn-al-topic')?.addEventListener('click', () => { soundFX.click(); anlingState.topicIdx += 1; renderAnlingStage(); });
    stage.querySelectorAll('[data-alsus]').forEach((b) => {
      b.addEventListener('click', () => {
        soundFX.click();
        const s = Number(b.dataset.alsus);
        anlingState.suspects[s] = (anlingState.suspects[s] || 0) + 1;
        renderAnlingStage();
      });
    });
    stage.querySelectorAll('[data-alvote]').forEach((b) => {
      b.addEventListener('click', () => {
        const s = Number(b.dataset.alvote);
        anlingState.eliminated.add(s);
        if (s === anlingState.spySeat) {
          soundFX.hint();
          anlingState.spyComebackOpen = true;
          showToast(`🎯 抓到臥底 ${s} 號了！快看臥底能不能猜對暗令逆轉勝！`);
        } else {
          soundFX.no();
          showToast(`😅 ${s} 號其實是好人！臥底還在場上偷偷演戲喔！`);
        }
        renderAnlingStage();
      });
    });
    stage.querySelectorAll('[data-alguess]').forEach((b) => {
      b.addEventListener('click', () => {
        const ok = b.dataset.alok === '1';
        anlingState.revealedAll = true;
        soundFX.win();
        triggerConfetti(90);
        showToast(ok ? '🕶️ 臥底精準猜中好人暗令！奇蹟逆轉大獲全勝！' : '🎉 臥底猜錯啦！好人陣營大獲全勝！');
        renderAnlingStage();
      });
    });
    $('btn-al-reveal')?.addEventListener('click', () => {
      anlingState.revealedAll = true;
      soundFX.win();
      renderAnlingStage();
    });
  }

  let refreshAnlingRoomBar = () => {};
  function setupAnling() {
    refreshAnlingRoomBar = () =>
      renderRoomBar('anling', 'anling-room-bar', {
        getCreateOpts: () => ({ playerCount: anlingState.playerCount, modeOpt: 0 }),
        onRoundChange: (r) => dealAnlingRound(r.seed + r.round * 53)
      });
    refreshAnlingRoomBar();
    dealAnlingRound();
  }

  /* ==========================================================================
   * 13. 🎯 誰最有可能（匿名補一刀反殺）＆ 🎡 真心話大冒險轉盤
   * ========================================================================== */
  const likelyState = {
    mode: 'likely', // likely | tod
    packId: 'classic',
    idx: 0,
    players: [
      { name: '1 號玩家', score: 0 },
      { name: '2 號玩家', score: 0 },
      { name: '3 號玩家', score: 0 },
      { name: '4 號玩家', score: 0 },
      { name: '5 號玩家', score: 0 }
    ],
    // 誰最有可能
    votePhase: 'voting', // voting | revealed
    voterIdx: 0,
    votes: [], // { voterIdx, voterName, targetIdx, roast }
    // 真心話大冒險
    todVictimIdx: null,
    todSpinning: false,
    todChoice: null, // truth | dare
    todCards: [], // 3 cards { text, votes }
    todPickedCard: null
  };

  function getLikelyPool() {
    const pk = LIKELY_PACKS.find((p) => p.id === likelyState.packId) || LIKELY_PACKS[0];
    return activeRooms.likely ? seededShuffle(pk.prompts, activeRooms.likely.seed, 141) : pk.prompts;
  }

  function renderLikelyStage() {
    const stage = $('stage-likely');
    if (!stage) return;
    const pool = getLikelyPool();
    const curPrompt = pool[likelyState.idx % pool.length];

    // 統計得票最高苦主
    const tally = new Array(likelyState.players.length).fill(0);
    likelyState.votes.forEach((v) => { if (tally[v.targetIdx] !== undefined) tally[v.targetIdx]++; });
    const maxVotes = Math.max(0, ...tally);
    const topVictimIdx = tally.indexOf(maxVotes);

    stage.innerHTML = `
      <div class="segmented segmented-lg" id="lk-mode-tabs">
        <button type="button" class="${likelyState.mode === 'likely' ? 'active' : ''}" data-lkmode="likely">🎯 誰最有可能（匿名補一刀）</button>
        <button type="button" class="${likelyState.mode === 'tod' ? 'active' : ''}" data-lkmode="tod">🎡 真心話大冒險轉盤</button>
      </div>

      <div class="responsive-2col">
        <div class="panel">
          ${
            likelyState.mode === 'likely'
              ? `
              <div class="chip-wrap" style="margin-bottom:10px;">
                ${LIKELY_PACKS.map((p) => `<button type="button" class="age-chip ${p.id === likelyState.packId ? 'active' : ''}" data-lkpack="${p.id}">${p.label}</button>`).join('')}
              </div>
              <div class="soup-surface-box" style="margin-bottom:12px;">
                <small>🎯 本輪靈魂拷問</small>
                <p style="font-size:1.18rem;font-weight:900;">${escapeHtml(curPrompt)}</p>
              </div>
              ${
                likelyState.votePhase === 'voting'
                  ? (() => {
                      const voter = likelyState.players[likelyState.voterIdx % likelyState.players.length];
                      return `
                      <div class="panel" style="background:var(--surface-soft);">
                        <strong>🗳️ 輪到【${escapeHtml(voter.name)}】秘密投票＋補一刀！</strong>
                        <small style="display:block;color:var(--text-muted);margin:4px 0 8px;">已秘密投票 ${likelyState.votes.length} / ${likelyState.players.length} 人</small>
                        <input type="text" id="input-lk-roast" class="action-input" placeholder="🗡️ 匿名補刀理由（選填，如：昨晚就看到他在啃雞腿！）" maxlength="40" style="margin-bottom:10px;" />
                        <div class="seat-grid">
                          ${likelyState.players.map((p, pi) => `<button type="button" class="seat-btn" data-lktarget="${pi}">👉 ${escapeHtml(p.name)}</button>`).join('')}
                        </div>
                        ${likelyState.votes.length >= 1 ? '<button type="button" class="btn btn-accent btn-block" id="btn-lk-reveal" style="margin-top:10px;">🎭 提前揭曉苦主＆匿名補刀牆！</button>' : ''}
                      </div>`;
                    })()
                  : `
                  <div class="emoji-reveal-card">
                    <span class="badge-pill">🎯 全場最高票苦主誕生！</span>
                    <div class="emoji-reveal-answer">${escapeHtml(likelyState.players[topVictimIdx]?.name || '神秘苦主')}（${maxVotes} 票！）</div>
                    <p class="emoji-reveal-explain">苦主看完底下「匿名補刀牆」，可以點一句最欠揍的吐槽「🗡️ 反殺抓兇手」猜是誰寫的！</p>
                  </div>
                  <div class="mini-log-list" style="margin-top:12px;">
                    ${
                      likelyState.votes.filter((v) => v.roast).length
                        ? likelyState.votes
                            .filter((v) => v.roast)
                            .map(
                              (v, ri) => `
                            <div class="mini-log-item">
                              <span>💬 「${escapeHtml(v.roast)}」<small style="color:var(--text-muted);">（投給 ${escapeHtml(likelyState.players[v.targetIdx]?.name || '')}）</small></span>
                              <button type="button" class="chip-btn accent-chip" data-lksnipe="${ri}">🗡️ 抓兇手</button>
                            </div>`
                            )
                            .join('')
                        : '<small>這輪大家很善良，沒有寫匿名補刀理由！</small>'
                    }
                  </div>
                  <button type="button" class="btn btn-primary btn-lg btn-block" id="btn-lk-next" style="margin-top:12px;">下一題拷問 ⏭️</button>`
              }`
              : `
              <div class="panel-header"><h3>🎡 真心話大冒險命運轉盤</h3></div>
              <div class="tod-spinner-box">
                <div class="tod-victim-display" id="tod-victim-display">
                  ${likelyState.todVictimIdx !== null ? `😱 命運選中：<strong>${escapeHtml(likelyState.players[likelyState.todVictimIdx]?.name)}</strong>！` : '按下轉盤挑出本輪幸運兒！'}
                </div>
                <button type="button" class="btn btn-primary btn-lg btn-block" id="btn-tod-spin" ${likelyState.todSpinning ? 'disabled' : ''}>
                  ${likelyState.todSpinning ? '🎡 命運旋轉中…' : '🎡 轉動命運挑出苦主！'}
                </button>
              </div>
              ${
                likelyState.todVictimIdx !== null && !likelyState.todSpinning
                  ? `
                  <div class="mode-btn-row" style="margin-top:12px;">
                    <button type="button" class="btn btn-accent btn-lg" id="btn-tod-truth">💬 選真心話（抽 3 張讓全場投）</button>
                    <button type="button" class="btn btn-danger btn-lg" id="btn-tod-dare">🔥 選大冒險（抽 3 張讓全場投）</button>
                  </div>`
                  : ''
              }
              ${
                likelyState.todCards.length
                  ? `
                  <div style="margin-top:12px;">
                    <p class="hint-note" style="margin:0 0 8px;">🗳️ 全場投票決定要他執行哪一張（點擊加票或直接定案）：</p>
                    <div class="action-btn-stack">
                      ${likelyState.todCards
                        .map(
                          (c, ci) => `
                        <button type="button" class="bluff-opt-card ${likelyState.todPickedCard === ci ? 'picked' : ''}" data-todcard="${ci}">
                          <span class="badge-pill">${ci + 1}</span>
                          <span style="flex:1;text-align:left;">${escapeHtml(c.text)}</span>
                          <span class="badge-pill">${c.votes} 票</span>
                        </button>`
                        )
                        .join('')}
                    </div>
                    <div class="mode-btn-row" style="margin-top:10px;">
                      <button type="button" class="btn btn-success-solid" id="btn-tod-pass">✅ 挑戰成功！+1 分</button>
                      <button type="button" class="btn btn-outline" id="btn-tod-fail">😅 認輸跳過（再轉下位）</button>
                    </div>
                  </div>`
                  : ''
              }`
          }
        </div>

        <div class="panel">
          <div class="panel-header">
            <h3>👥 玩家名單與積分（2～16 人）</h3>
            <div class="mini-stepper">
              <button type="button" id="btn-lk-p-minus">−</button>
              <span>${likelyState.players.length} 人</span>
              <button type="button" id="btn-lk-p-plus">+</button>
            </div>
          </div>
          <div class="scoreboard-grid">
            ${likelyState.players
              .map(
                (p, i) => `
              <div class="score-team-card">
                <input type="text" value="${escapeHtml(p.name)}" data-lkname="${i}" maxlength="10" />
                <div class="score-team-bottom"><span class="score-val">${p.score} 分</span></div>
              </div>`
              )
              .join('')}
          </div>
        </div>
      </div>
    `;

    stage.querySelectorAll('[data-lkmode]').forEach((b) => {
      b.addEventListener('click', () => { soundFX.click(); likelyState.mode = b.dataset.lkmode; renderLikelyStage(); });
    });
    stage.querySelectorAll('[data-lkpack]').forEach((b) => {
      b.addEventListener('click', () => {
        soundFX.click();
        likelyState.packId = b.dataset.lkpack;
        likelyState.idx = 0;
        likelyState.votePhase = 'voting';
        likelyState.voterIdx = 0;
        likelyState.votes = [];
        renderLikelyStage();
      });
    });

    stage.querySelectorAll('[data-lktarget]').forEach((b) => {
      b.addEventListener('click', () => {
        const targetIdx = Number(b.dataset.lktarget);
        const roast = ($('input-lk-roast')?.value || '').trim();
        const voterIdx = likelyState.voterIdx % likelyState.players.length;
        likelyState.votes.push({ voterIdx, voterName: likelyState.players[voterIdx].name, targetIdx, roast });
        likelyState.voterIdx += 1;
        soundFX.click();
        if (likelyState.voterIdx >= likelyState.players.length) {
          likelyState.votePhase = 'revealed';
          soundFX.win();
          triggerConfetti(70);
        }
        renderLikelyStage();
      });
    });

    $('btn-lk-reveal')?.addEventListener('click', () => {
      likelyState.votePhase = 'revealed';
      soundFX.win();
      triggerConfetti(70);
      renderLikelyStage();
    });

    stage.querySelectorAll('[data-lksnipe]').forEach((b) => {
      b.addEventListener('click', () => {
        const roasts = likelyState.votes.filter((v) => v.roast);
        const rItem = roasts[Number(b.dataset.lksnipe)];
        if (!rItem) return;
        soundFX.click();
        openActionModal(
          '🗡️ 苦主反殺！猜這句補刀是誰寫的？',
          `<p class="modal-sub">匿名補刀內容：<strong>「${escapeHtml(rItem.roast)}」</strong></p>
          <div class="seat-grid">${likelyState.players.map((p, i) => `<button type="button" class="seat-btn" data-snipepick="${i}">${escapeHtml(p.name)}</button>`).join('')}</div>`
        );
        $('action-modal-body').querySelectorAll('[data-snipepick]').forEach((sb) => {
          sb.addEventListener('click', () => {
            const guessIdx = Number(sb.dataset.snipepick);
            closeActionModal();
            if (guessIdx === rItem.voterIdx) {
              likelyState.players[topVictimIdx].score += 2;
              likelyState.players[rItem.voterIdx].score = Math.max(0, likelyState.players[rItem.voterIdx].score - 1);
              soundFX.win();
              triggerConfetti(60);
              showToast(`🎯 反殺成功！兇手果然是 ${rItem.voterName}！苦主 +2 分、兇手 -1 分！`);
            } else {
              soundFX.no();
              showToast(`😂 猜錯啦！這句補刀其實是 ${rItem.voterName} 偷寫的！`);
            }
            renderLikelyStage();
          });
        });
      });
    });

    $('btn-lk-next')?.addEventListener('click', () => {
      soundFX.click();
      likelyState.idx += 1;
      likelyState.votePhase = 'voting';
      likelyState.voterIdx = 0;
      likelyState.votes = [];
      if (activeRooms.likely) { activeRooms.likely.round = likelyState.idx + 1; refreshLikelyRoomBar(); }
      renderLikelyStage();
    });

    // 真心話大冒險轉盤
    $('btn-tod-spin')?.addEventListener('click', () => {
      soundFX.unlock();
      likelyState.todSpinning = true;
      likelyState.todCards = [];
      likelyState.todPickedCard = null;
      renderLikelyStage();
      let ticks = 0;
      const total = 18 + Math.floor(Math.random() * 10);
      const timer = setInterval(() => {
        ticks++;
        likelyState.todVictimIdx = ticks % likelyState.players.length;
        const disp = $('tod-victim-display');
        if (disp) disp.innerHTML = `🎡 <strong>${escapeHtml(likelyState.players[likelyState.todVictimIdx].name)}</strong>`;
        soundFX.click();
        if (ticks >= total) {
          clearInterval(timer);
          likelyState.todSpinning = false;
          soundFX.win();
          triggerConfetti(45);
          renderLikelyStage();
        }
      }, 85);
    });

    const dealTod3 = (type) => {
      soundFX.flip();
      likelyState.todChoice = type;
      const src = type === 'truth' ? TRUTH_PROMPTS : DARE_PROMPTS;
      const picks = [...src].sort(() => Math.random() - 0.5).slice(0, 3);
      likelyState.todCards = picks.map((t) => ({ text: t, votes: 0 }));
      likelyState.todPickedCard = null;
      renderLikelyStage();
    };
    $('btn-tod-truth')?.addEventListener('click', () => dealTod3('truth'));
    $('btn-tod-dare')?.addEventListener('click', () => dealTod3('dare'));

    stage.querySelectorAll('[data-todcard]').forEach((b) => {
      b.addEventListener('click', () => {
        const ci = Number(b.dataset.todcard);
        likelyState.todCards[ci].votes += 1;
        likelyState.todPickedCard = ci;
        soundFX.click();
        renderLikelyStage();
      });
    });

    $('btn-tod-pass')?.addEventListener('click', () => {
      if (likelyState.todVictimIdx !== null) {
        likelyState.players[likelyState.todVictimIdx].score += 1;
      }
      soundFX.win();
      triggerConfetti(60);
      showToast('🎉 勇氣可嘉挑戰成功 ＋1 分！');
      likelyState.todCards = [];
      renderLikelyStage();
    });
    $('btn-tod-fail')?.addEventListener('click', () => {
      soundFX.no();
      likelyState.todCards = [];
      renderLikelyStage();
    });

    $('btn-lk-p-minus')?.addEventListener('click', () => { if (likelyState.players.length > 2) { soundFX.click(); likelyState.players.pop(); renderLikelyStage(); } });
    $('btn-lk-p-plus')?.addEventListener('click', () => { if (likelyState.players.length < 16) { soundFX.click(); likelyState.players.push({ name: `${likelyState.players.length + 1} 號玩家`, score: 0 }); renderLikelyStage(); } });
    stage.querySelectorAll('[data-lkname]').forEach((inp) => {
      inp.addEventListener('input', () => { likelyState.players[Number(inp.dataset.lkname)].name = inp.value; });
    });
  }

  let refreshLikelyRoomBar = () => {};
  function setupLikely() {
    refreshLikelyRoomBar = () =>
      renderRoomBar('likely', 'likely-room-bar', {
        getCreateOpts: () => ({ playerCount: likelyState.players.length, modeOpt: likelyState.mode === 'likely' ? 0 : 1 }),
        onRoundChange: (r) => { likelyState.idx = r.round - 1; likelyState.votePhase = 'voting'; likelyState.votes = []; likelyState.voterIdx = 0; renderLikelyStage(); }
      });
    refreshLikelyRoomBar();
    renderLikelyStage();
  }

  // 啟動本模組全部 6 款遊戲
  setupWave();
  setupDraw();
  setupBluff();
  setupQuip();
  setupAnling();
  setupLikely();

  return {
    stopAllActivities() {
      stopDrawTimer();
    },
    handlesGame(gameId) {
      return Object.prototype.hasOwnProperty.call(activeRooms, gameId);
    },
    joinPartyRoom(decoded, initialRound = 1) {
      const g = decoded.gameId;
      activeRooms[g] = { ...decoded, round: Math.max(1, initialRound) };
      if (g === 'wave') {
        waveState.playerCount = Math.min(12, Math.max(2, decoded.playerCount));
        waveState.spectrumIdx = activeRooms.wave.round - 1;
        refreshWaveRoomBar();
        dealWaveRound(decoded.seed + activeRooms.wave.round * 29);
      } else if (g === 'draw') {
        drawState.mode = decoded.modeOpt === 1 ? 'pictionary' : 'relay';
        drawState.playerCount = Math.min(10, Math.max(3, decoded.playerCount));
        drawState.picIdx = activeRooms.draw.round - 1;
        refreshDrawRoomBar();
        renderDrawStage();
      } else if (g === 'bluff') {
        refreshBluffRoomBar();
        buildBluffDeck(decoded.seed);
        bluffState.idx = (activeRooms.bluff.round - 1) % Math.max(1, bluffState.deck.length);
        resetBluffRound();
      } else if (g === 'quip') {
        refreshQuipRoomBar();
        buildQuipDeck(decoded.seed);
        quipState.idx = (activeRooms.quip.round - 1) % Math.max(1, quipState.deck.length);
        resetQuipBattle();
      } else if (g === 'anling') {
        anlingState.playerCount = Math.min(12, Math.max(4, decoded.playerCount));
        refreshAnlingRoomBar();
        dealAnlingRound(decoded.seed + activeRooms.anling.round * 53);
      } else if (g === 'likely') {
        likelyState.mode = decoded.modeOpt === 1 ? 'tod' : 'likely';
        likelyState.idx = activeRooms.likely.round - 1;
        refreshLikelyRoomBar();
        renderLikelyStage();
      }
    }
  };
}
