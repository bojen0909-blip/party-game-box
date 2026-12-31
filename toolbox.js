/**
 * 派對遊戲盒 v4.0 — 🧰 派對萬用工具箱（免伺服器、跨遊戲隨時開啟）
 * 1. 🎡 幸運轉盤／抽籤懲罰器（高畫質 Canvas 動畫＋滴答音效＋彩帶）
 * 2. 👥 一鍵隨機分隊器（2～6 隊平均分組，一鍵匯入總計分板）
 * 3. 🏆 今晚總計分板（自動本機儲存，跨遊戲累計頒發今晚總冠軍）
 */

import { TOOLBOX_WHEEL_PRESETS } from './wanpai-data.js';
import { soundFX } from './sound.js';

const SCOREBOARD_KEY = 'partybox_global_scoreboard_v1';
const WHEEL_COLORS = ['#ff6b6b', '#fbbf24', '#34d399', '#38bdf8', '#a78bfa', '#f472b6', '#fb923c', '#2dd4bf'];
const TEAM_META = [
  { name: '🔴 紅隊', color: '#ef4444' },
  { name: '🔵 藍隊', color: '#2563eb' },
  { name: '🟡 黃隊', color: '#eab308' },
  { name: '🟢 綠隊', color: '#16a34a' },
  { name: '🟣 紫隊', color: '#9333ea' },
  { name: '🟠 橘隊', color: '#f97316' }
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

function loadGlobalScores() {
  try {
    const raw = localStorage.getItem(SCOREBOARD_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) return parsed;
    }
  } catch {}
  return [
    { name: '1 號玩家', score: 0 },
    { name: '2 號玩家', score: 0 },
    { name: '3 號玩家', score: 0 },
    { name: '4 號玩家', score: 0 }
  ];
}

function saveGlobalScores(list) {
  try { localStorage.setItem(SCOREBOARD_KEY, JSON.stringify(list)); } catch {}
}

export function initPartyToolbox({ showToast, triggerConfetti }) {
  const state = {
    tab: 'wheel', // wheel | grouper | scoreboard
    // 轉盤
    wheelPreset: 'penalty',
    wheelItems: [...TOOLBOX_WHEEL_PRESETS[1].items],
    wheelAngle: 0,
    wheelSpinning: false,
    wheelWinner: '',
    // 分組器
    groupNamesText: '1 號\n2 號\n3 號\n4 號\n5 號\n6 號',
    groupTeamCount: 2,
    lastGroups: [],
    // 總計分板
    scores: loadGlobalScores()
  };

  function drawWheelCanvas() {
    const canvas = $('toolbox-wheel-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    const cx = size / 2;
    const cy = size / 2;
    const r = cx - 10;
    const items = state.wheelItems.length ? state.wheelItems : ['選項 1', '選項 2'];
    const slice = (Math.PI * 2) / items.length;

    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(state.wheelAngle);

    items.forEach((label, i) => {
      const start = i * slice;
      const end = start + slice;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, start, end);
      ctx.closePath();
      ctx.fillStyle = WHEEL_COLORS[i % WHEEL_COLORS.length];
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      ctx.save();
      ctx.rotate(start + slice / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#1e1b4b';
      ctx.font = items.length > 10 ? 'bold 12px sans-serif' : 'bold 14px sans-serif';
      const shortText = label.length > 10 ? label.slice(0, 10) + '…' : label;
      ctx.fillText(shortText, r - 14, 5);
      ctx.restore();
    });

    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#1e1b4b';
    ctx.stroke();
    ctx.restore();

    // 頂部指針對準 12 點鐘方向
    ctx.beginPath();
    ctx.moveTo(cx - 12, 4);
    ctx.lineTo(cx + 12, 4);
    ctx.lineTo(cx, 26);
    ctx.closePath();
    ctx.fillStyle = '#ef4444';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#1e1b4b';
    ctx.stroke();
  }

  function spinWheel() {
    if (state.wheelSpinning || state.wheelItems.length < 2) return;
    soundFX.unlock();
    state.wheelSpinning = true;
    state.wheelWinner = '';
    const startAngle = state.wheelAngle;
    const extraSpin = Math.PI * 2 * (5 + Math.random() * 4) + Math.random() * Math.PI * 2;
    const duration = 3400;
    const t0 = performance.now();
    let lastSliceIdx = -1;
    const slice = (Math.PI * 2) / state.wheelItems.length;

    const step = (now) => {
      const t = Math.min(1, (now - t0) / duration);
      // easeOutCubic
      const ease = 1 - Math.pow(1 - t, 3);
      state.wheelAngle = startAngle + extraSpin * ease;
      drawWheelCanvas();

      // 算出目前指針（-PI/2 頂部）指到的格子，換格就播滴答音效
      const norm = ((-Math.PI / 2 - state.wheelAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const curIdx = Math.floor(norm / slice) % state.wheelItems.length;
      if (curIdx !== lastSliceIdx) {
        lastSliceIdx = curIdx;
        soundFX.click();
      }

      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        state.wheelSpinning = false;
        state.wheelWinner = state.wheelItems[curIdx];
        soundFX.win();
        triggerConfetti(80);
        const resEl = $('tb-wheel-result');
        if (resEl) resEl.innerHTML = `🎉 抽中結果：<strong>${escapeHtml(state.wheelWinner)}</strong>！`;
        const btn = $('btn-tb-spin');
        if (btn) btn.disabled = false;
      }
    };
    const btn = $('btn-tb-spin');
    if (btn) btn.disabled = true;
    requestAnimationFrame(step);
  }

  function renderToolboxBody() {
    const tabBar = $('toolbox-tabs');
    const body = $('toolbox-modal-body');
    if (!tabBar || !body) return;

    tabBar.innerHTML = [
      { id: 'wheel', label: '🎡 幸運轉盤／抽籤' },
      { id: 'grouper', label: '👥 一鍵隨機分隊' },
      { id: 'scoreboard', label: '🏆 今晚總計分板' }
    ]
      .map((t) => `<button type="button" class="${state.tab === t.id ? 'active' : ''}" data-tbtab="${t.id}">${t.label}</button>`)
      .join('');

    tabBar.querySelectorAll('[data-tbtab]').forEach((b) => {
      b.addEventListener('click', () => {
        soundFX.click();
        state.tab = b.dataset.tbtab;
        renderToolboxBody();
      });
    });

    if (state.tab === 'wheel') {
      body.innerHTML = `
        <div class="chip-wrap" style="margin-bottom:10px;">
          ${TOOLBOX_WHEEL_PRESETS.map((p) => `<button type="button" class="age-chip ${p.id === state.wheelPreset ? 'active' : ''}" data-wpreset="${p.id}">${p.label}</button>`).join('')}
        </div>
        <div class="wheel-stage">
          <canvas id="toolbox-wheel-canvas" width="280" height="280"></canvas>
          <div class="wheel-result-banner" id="tb-wheel-result">${state.wheelWinner ? `🎉 抽中結果：<strong>${escapeHtml(state.wheelWinner)}</strong>！` : '點擊下方大按鈕啟動命運轉盤！'}</div>
          <button type="button" class="btn btn-primary btn-lg btn-block" id="btn-tb-spin">🎡 開始旋轉抽籤！</button>
        </div>
        <details class="accordion" style="margin-top:12px;">
          <summary>✏️ 自訂轉盤項目（一行一個選項）</summary>
          <div class="accordion-body">
            <textarea id="tb-wheel-text" rows="5">${escapeHtml(state.wheelItems.join('\n'))}</textarea>
            <button type="button" class="btn btn-sm btn-accent" id="btn-tb-apply-wheel" style="margin-top:8px;">套用到轉盤</button>
          </div>
        </details>
      `;
      drawWheelCanvas();

      body.querySelectorAll('[data-wpreset]').forEach((b) => {
        b.addEventListener('click', () => {
          soundFX.click();
          const p = TOOLBOX_WHEEL_PRESETS.find((x) => x.id === b.dataset.wpreset);
          if (!p) return;
          state.wheelPreset = p.id;
          state.wheelItems = [...p.items];
          state.wheelWinner = '';
          renderToolboxBody();
        });
      });
      $('btn-tb-spin')?.addEventListener('click', spinWheel);
      $('btn-tb-apply-wheel')?.addEventListener('click', () => {
        const lines = ($('tb-wheel-text')?.value || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
        if (lines.length < 2) { showToast('請至少輸入 2 個選項喔！'); return; }
        state.wheelPreset = 'custom';
        state.wheelItems = lines;
        state.wheelWinner = '';
        soundFX.hint();
        renderToolboxBody();
      });
    } else if (state.tab === 'grouper') {
      body.innerHTML = `
        <p class="modal-sub">輸入所有參與者名字（一行一個），秒分最公平隊伍！分完可一鍵匯入今晚總計分板！</p>
        <div class="setting-row" style="padding-top:0;">
          <div><strong>🚩 要分成幾隊？</strong></div>
          <div class="segmented">
            ${[2, 3, 4, 5, 6].map((n) => `<button type="button" class="${state.groupTeamCount === n ? 'active' : ''}" data-gcnt="${n}">${n} 隊</button>`).join('')}
          </div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0;">
          ${[4, 6, 8, 10, 12].map((n) => `<button type="button" class="chip-btn" data-gfill="${n}">快填 ${n} 人</button>`).join('')}
        </div>
        <textarea id="tb-group-names" rows="4" placeholder="每行一位玩家名字">${escapeHtml(state.groupNamesText)}</textarea>
        <button type="button" class="btn btn-primary btn-lg btn-block" id="btn-tb-do-group" style="margin-top:10px;">🎲 一鍵隨機分隊！</button>
        ${
          state.lastGroups.length
            ? `<div class="groups-result-grid" style="margin-top:12px;">
                ${state.lastGroups
                  .map(
                    (g, i) => `
                  <div class="group-result-card" style="border-top:4px solid ${TEAM_META[i % TEAM_META.length].color};">
                    <strong>${TEAM_META[i % TEAM_META.length].name}（${g.length} 人）</strong>
                    <div class="chip-wrap" style="margin-top:6px;">${g.map((m) => `<span class="badge-pill">${escapeHtml(m)}</span>`).join('')}</div>
                  </div>`
                  )
                  .join('')}
              </div>
              <button type="button" class="btn btn-accent btn-block" id="btn-tb-import-groups" style="margin-top:10px;">📥 把這 ${state.lastGroups.length} 隊直接匯入「🏆 總計分板」</button>`
            : ''
        }
      `;
      body.querySelectorAll('[data-gcnt]').forEach((b) => {
        b.addEventListener('click', () => { soundFX.click(); state.groupTeamCount = Number(b.dataset.gcnt); renderToolboxBody(); });
      });
      body.querySelectorAll('[data-gfill]').forEach((b) => {
        b.addEventListener('click', () => {
          soundFX.click();
          const n = Number(b.dataset.gfill);
          state.groupNamesText = Array.from({ length: n }, (_, i) => `${i + 1} 號玩家`).join('\n');
          renderToolboxBody();
        });
      });
      $('btn-tb-do-group')?.addEventListener('click', () => {
        state.groupNamesText = $('tb-group-names').value;
        const names = state.groupNamesText.split(/[\r\n,，、]+/).map((s) => s.trim()).filter(Boolean);
        if (names.length < state.groupTeamCount) {
          showToast(`玩家人數少於 ${state.groupTeamCount} 隊，請多加幾位名字！`);
          return;
        }
        const shuffled = [...names].sort(() => Math.random() - 0.5);
        const groups = Array.from({ length: state.groupTeamCount }, () => []);
        shuffled.forEach((nm, idx) => groups[idx % state.groupTeamCount].push(nm));
        state.lastGroups = groups;
        soundFX.win();
        triggerConfetti(50);
        renderToolboxBody();
      });
      $('btn-tb-import-groups')?.addEventListener('click', () => {
        state.scores = state.lastGroups.map((_, i) => ({ name: TEAM_META[i % TEAM_META.length].name, score: 0 }));
        saveGlobalScores(state.scores);
        state.tab = 'scoreboard';
        soundFX.win();
        showToast('📥 已將分隊匯入今晚總計分板！');
        renderToolboxBody();
      });
    } else {
      const ranked = [...state.scores].map((s, idx) => ({ ...s, idx })).sort((a, b) => b.score - a.score);
      const medals = ['🥇', '🥈', '🥉'];
      body.innerHTML = `
        <p class="modal-sub">跨遊戲自動儲存！不管切換哪一款小遊戲，隨時點頂部「🧰 工具」就能幫贏家加分！</p>
        <div class="global-score-list">
          ${ranked
            .map(
              (row, rankPos) => `
            <div class="global-score-row">
              <span class="rank-medal">${medals[rankPos] || `#${rankPos + 1}`}</span>
              <input type="text" value="${escapeHtml(row.name)}" data-gsname="${row.idx}" maxlength="12" />
              <strong class="gs-val">${row.score}</strong>
              <div class="gs-btns">
                <button type="button" class="chip-btn" data-gsadd="${row.idx}" data-d="-1">-1</button>
                <button type="button" class="chip-btn accent-chip" data-gsadd="${row.idx}" data-d="1">+1</button>
                <button type="button" class="chip-btn" data-gsadd="${row.idx}" data-d="2">+2</button>
                <button type="button" class="text-btn danger-text" data-gsdel="${row.idx}" aria-label="刪除">✕</button>
              </div>
            </div>`
            )
            .join('')}
        </div>
        <form class="inline-add-form" id="form-gs-add" style="margin-top:10px;">
          <input type="text" id="input-gs-new" placeholder="新增玩家或隊伍名稱…" maxlength="12" />
          <button type="submit" class="btn btn-sm btn-primary">＋新增</button>
        </form>
        <div class="mode-btn-row" style="margin-top:12px;">
          <button type="button" class="btn btn-accent" id="btn-gs-champion">🏆 頒發今晚派對總冠軍！</button>
          <button type="button" class="btn btn-outline" id="btn-gs-reset">🔄 全部歸零</button>
        </div>
      `;

      body.querySelectorAll('[data-gsname]').forEach((inp) => {
        inp.addEventListener('input', () => {
          state.scores[Number(inp.dataset.gsname)].name = inp.value;
          saveGlobalScores(state.scores);
        });
      });
      body.querySelectorAll('[data-gsadd]').forEach((b) => {
        b.addEventListener('click', () => {
          const i = Number(b.dataset.gsadd);
          const d = Number(b.dataset.d);
          state.scores[i].score = Math.max(0, state.scores[i].score + d);
          saveGlobalScores(state.scores);
          if (d > 0) soundFX.hint(); else soundFX.click();
          renderToolboxBody();
        });
      });
      body.querySelectorAll('[data-gsdel]').forEach((b) => {
        b.addEventListener('click', () => {
          if (state.scores.length <= 2) { showToast('至少保留 2 筆計分對象喔！'); return; }
          state.scores.splice(Number(b.dataset.gsdel), 1);
          saveGlobalScores(state.scores);
          soundFX.click();
          renderToolboxBody();
        });
      });
      $('form-gs-add')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const nm = $('input-gs-new').value.trim();
        if (!nm) return;
        state.scores.push({ name: nm, score: 0 });
        saveGlobalScores(state.scores);
        soundFX.click();
        renderToolboxBody();
      });
      $('btn-gs-champion')?.addEventListener('click', () => {
        const top = [...state.scores].sort((a, b) => b.score - a.score)[0];
        soundFX.win();
        triggerConfetti(140);
        showToast(`🏆 恭喜【${top?.name || '冠軍'}】以 ${top?.score || 0} 分榮登今晚派對總冠軍！！`, 4200);
      });
      $('btn-gs-reset')?.addEventListener('click', () => {
        state.scores.forEach((s) => { s.score = 0; });
        saveGlobalScores(state.scores);
        soundFX.click();
        renderToolboxBody();
        showToast('已重置今晚總計分板！');
      });
    }
  }

  return {
    open(defaultTab = 'wheel') {
      state.tab = defaultTab;
      renderToolboxBody();
      $('modal-toolbox')?.classList.remove('hidden');
    }
  };
}
