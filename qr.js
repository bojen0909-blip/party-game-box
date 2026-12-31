/**
 * 輕量純 JS ISO/IEC 18004 QR Code 產生器 (Version 1–10, ECC Level L, Byte Mode)
 * 零外部依賴、完全離線運作，讓玩家用 iPhone 相機直接掃碼進房！
 */

// GF(256) 指數與對數表（質多項式 0x11d）
const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return EXP[LOG[a] + LOG[b]];
}

function rsGeneratorPoly(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsEncode(data, ecCount) {
  const gen = rsGeneratorPoly(ecCount);
  const rem = new Uint8Array(ecCount);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ rem[0];
    for (let j = 0; j < ecCount - 1; j++) {
      rem[j] = rem[j + 1] ^ gfMul(gen[j + 1], factor);
    }
    rem[ecCount - 1] = gfMul(gen[ecCount], factor);
  }
  return rem;
}

// Version 1..10, ECC Level L 規格表: [totalDataCodewords, ecPerBlock, [[count, dataCw], ...], alignPositions]
const VERSION_SPEC_L = [
  null,
  { totalData: 19, ecPerBlock: 7, blocks: [[1, 19]], align: [] },
  { totalData: 34, ecPerBlock: 10, blocks: [[1, 34]], align: [6, 18] },
  { totalData: 55, ecPerBlock: 15, blocks: [[1, 55]], align: [6, 22] },
  { totalData: 80, ecPerBlock: 20, blocks: [[1, 80]], align: [6, 26] },
  { totalData: 108, ecPerBlock: 26, blocks: [[1, 108]], align: [6, 30] },
  { totalData: 136, ecPerBlock: 18, blocks: [[2, 68]], align: [6, 34] },
  { totalData: 156, ecPerBlock: 20, blocks: [[2, 78]], align: [6, 22, 38] },
  { totalData: 194, ecPerBlock: 24, blocks: [[2, 97]], align: [6, 24, 42] },
  { totalData: 232, ecPerBlock: 30, blocks: [[2, 116]], align: [6, 26, 46] },
  { totalData: 274, ecPerBlock: 18, blocks: [[2, 68], [2, 69]], align: [6, 28, 50] }
];

// ECC Level L 格式資訊 15-bit (已與 0x5412 XOR 過)，對應 mask 0..7
const FORMAT_BITS_L = [
  0x77c4, 0x72f3, 0x7daa, 0x789d,
  0x662f, 0x6318, 0x6c41, 0x6976
];

// Version 7..10 版本資訊 18-bit BCH
const VERSION_BITS = {
  7: 0x07c94,
  8: 0x085bc,
  9: 0x09a99,
  10: 0x0a4d3
};

function chooseVersion(byteLen) {
  for (let v = 1; v <= 10; v++) {
    const capBits = VERSION_SPEC_L[v].totalData * 8;
    const countBits = v <= 9 ? 8 : 16;
    const neededBits = 4 + countBits + byteLen * 8;
    if (neededBits <= capBits) return v;
  }
  throw new Error('URL 太長，超過 QR Code 支援長度');
}

function buildCodewords(bytes, version) {
  const spec = VERSION_SPEC_L[version];
  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  };

  // Byte mode (0100)
  pushBits(0b0100, 4);
  pushBits(bytes.length, version <= 9 ? 8 : 16);
  for (const b of bytes) pushBits(b, 8);

  const maxBits = spec.totalData * 8;
  // Terminator (up to 4 zero bits)
  const termLen = Math.min(4, maxBits - bits.length);
  for (let i = 0; i < termLen; i++) bits.push(0);
  // Pad to byte boundary
  while (bits.length % 8 !== 0) bits.push(0);

  const dataCw = [];
  for (let i = 0; i < bits.length; i += 8) {
    let val = 0;
    for (let j = 0; j < 8; j++) val = (val << 1) | bits[i + j];
    dataCw.push(val);
  }
  const padBytes = [0xec, 0x11];
  let padIdx = 0;
  while (dataCw.length < spec.totalData) {
    dataCw.push(padBytes[padIdx++ % 2]);
  }

  // 分塊並計算 RS 糾錯碼
  const dataBlocks = [];
  const ecBlocks = [];
  let offset = 0;
  for (const [count, cwLen] of spec.blocks) {
    for (let c = 0; c < count; c++) {
      const slice = dataCw.slice(offset, offset + cwLen);
      offset += cwLen;
      dataBlocks.push(slice);
      ecBlocks.push(rsEncode(slice, spec.ecPerBlock));
    }
  }

  // 交錯合併資料塊與糾錯塊
  const finalCw = [];
  const maxDataLen = Math.max(...dataBlocks.map((b) => b.length));
  for (let i = 0; i < maxDataLen; i++) {
    for (const blk of dataBlocks) {
      if (i < blk.length) finalCw.push(blk[i]);
    }
  }
  for (let i = 0; i < spec.ecPerBlock; i++) {
    for (const ec of ecBlocks) {
      finalCw.push(ec[i]);
    }
  }

  return finalCw;
}

function createBaseMatrix(version) {
  const size = version * 4 + 17;
  // 0 = 未填, 1 = 淺色(功能), 2 = 深色(功能)
  const fn = Array.from({ length: size }, () => new Uint8Array(size));

  const setFn = (r, c, dark) => {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      fn[r][c] = dark ? 2 : 1;
    }
  };

  // Finder patterns + 1-module separator
  const placeFinder = (top, left) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = top + r;
        const cc = left + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCore = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        setFn(rr, cc, inOuter && (isBorder || isCore));
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  // Alignment patterns
  const align = VERSION_SPEC_L[version].align;
  for (let i = 0; i < align.length; i++) {
    for (let j = 0; j < align.length; j++) {
      const cr = align[i];
      const cc = align[j];
      // 跳過與三個定位角重疊的位置
      if (fn[cr][cc] !== 0) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dist = Math.max(Math.abs(dr), Math.abs(dc));
          setFn(cr + dr, cc + dc, dist === 0 || dist === 2);
        }
      }
    }
  }

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    if (fn[6][i] === 0) setFn(6, i, i % 2 === 0);
    if (fn[i][6] === 0) setFn(i, 6, i % 2 === 0);
  }

  // Dark module
  setFn(size - 8, 8, true);

  // 預留格式資訊區域（暫填淺色功能格）
  for (let i = 0; i <= 8; i++) {
    if (fn[8][i] === 0) setFn(8, i, false);
    if (fn[i][8] === 0) setFn(i, 8, false);
  }
  for (let i = size - 8; i < size; i++) {
    if (fn[8][i] === 0) setFn(8, i, false);
    if (fn[i][8] === 0) setFn(i, 8, false);
  }

  // Version 7+ 版本資訊區
  if (version >= 7) {
    const vBits = VERSION_BITS[version];
    for (let i = 0; i < 18; i++) {
      const bit = ((vBits >>> i) & 1) === 1;
      const a = Math.floor(i / 3);
      const b = size - 11 + (i % 3);
      setFn(a, b, bit);
      setFn(b, a, bit);
    }
  }

  return { size, fn };
}

function maskBit(maskId, r, c) {
  switch (maskId) {
    case 0: return (r + c) % 2 === 0;
    case 1: return r % 2 === 0;
    case 2: return c % 3 === 0;
    case 3: return (r + c) % 3 === 0;
    case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    default: return false;
  }
}

function applyFormatBits(matrix, size, maskId) {
  const fmt = FORMAT_BITS_L[maskId];
  const bitAt = (i) => ((fmt >>> i) & 1) === 1;

  // 第一份（左上定位角旁）
  const coords1 = [
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
    [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
  ];
  for (let i = 0; i < 15; i++) {
    const [r, c] = coords1[i];
    matrix[r][c] = bitAt(14 - i) ? 1 : 0;
  }

  // 第二份（左下與右上定位角旁）
  for (let i = 0; i < 7; i++) {
    matrix[size - 1 - i][8] = bitAt(14 - i) ? 1 : 0;
  }
  for (let i = 0; i < 8; i++) {
    matrix[8][size - 8 + i] = bitAt(7 - i) ? 1 : 0;
  }
}

function evaluatePenalty(matrix, size) {
  let penalty = 0;
  // Rule 1: 連續同色模組
  for (let r = 0; r < size; r++) {
    let runColor = matrix[r][0];
    let runLen = 1;
    for (let c = 1; c < size; c++) {
      if (matrix[r][c] === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = matrix[r][c];
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }
  for (let c = 0; c < size; c++) {
    let runColor = matrix[0][c];
    let runLen = 1;
    for (let r = 1; r < size; r++) {
      if (matrix[r][c] === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = matrix[r][c];
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }

  // Rule 2: 2x2 同色方塊
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = matrix[r][c];
      if (v === matrix[r][c + 1] && v === matrix[r + 1][c] && v === matrix[r + 1][c + 1]) {
        penalty += 3;
      }
    }
  }

  // Rule 4: 深淺色比例平衡
  let darkCount = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (matrix[r][c]) darkCount++;
    }
  }
  const ratio = (darkCount * 100) / (size * size);
  const k = Math.floor(Math.abs(ratio - 50) / 5);
  penalty += k * 10;

  return penalty;
}

export function generateQRMatrix(text) {
  const bytes = new TextEncoder().encode(text);
  const version = chooseVersion(bytes.length);
  const codewords = buildCodewords(bytes, version);
  const { size, fn } = createBaseMatrix(version);

  // 取得資料位元序列
  const dataBits = [];
  for (const cw of codewords) {
    for (let i = 7; i >= 0; i--) dataBits.push((cw >>> i) & 1);
  }

  let bestMatrix = null;
  let bestPenalty = Infinity;

  for (let maskId = 0; maskId < 8; maskId++) {
    const matrix = Array.from({ length: size }, (_, r) => {
      const row = new Uint8Array(size);
      for (let c = 0; c < size; c++) {
        row[c] = fn[r][c] === 2 ? 1 : 0;
      }
      return row;
    });

    // 蛇形填入資料位元並套用遮罩
    let bitIdx = 0;
    let upward = true;
    for (let col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col = 5; // 跳過垂直 timing pattern
      for (let step = 0; step < size; step++) {
        const row = upward ? size - 1 - step : step;
        for (let dc = 0; dc < 2; dc++) {
          const c = col - dc;
          if (fn[row][c] !== 0) continue;
          const rawBit = bitIdx < dataBits.length ? dataBits[bitIdx++] : 0;
          matrix[row][c] = rawBit ^ (maskBit(maskId, row, c) ? 1 : 0);
        }
      }
      upward = !upward;
    }

    applyFormatBits(matrix, size, maskId);
    const score = evaluatePenalty(matrix, size);
    if (score < bestPenalty) {
      bestPenalty = score;
      bestMatrix = matrix;
    }
  }

  return bestMatrix;
}

/**
 * 產生內含白色留白區（Quiet Zone）的高清 SVG QR Code，任何深色/淺色主題都好掃描！
 */
export function renderQRSvg(text) {
  const matrix = generateQRMatrix(text);
  const size = matrix.length;
  const quiet = 3;
  const total = size + quiet * 2;
  let d = '';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (matrix[r][c]) {
        d += `M${c + quiet},${r + quiet}h1v1h-1z`;
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges" role="img" aria-label="房間邀請 QR Code"><rect width="${total}" height="${total}" fill="#ffffff" rx="2"/><path d="${d}" fill="#0f172a"/></svg>`;
}
