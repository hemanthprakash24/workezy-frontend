// Compact standards-compliant QR Code generator (Byte mode, ECC Level L, Versions 1-6)
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a: number, b: number): number {
  return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree: number): number[] {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], GF_EXP[i]);
    }
    poly = next;
  }
  return poly;
}

function rsEncode(data: number[], ecLen: number): number[] {
  const gen = rsGeneratorPoly(ecLen);
  const res = [...data, ...new Array(ecLen).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const factor = res[i];
    if (factor !== 0) {
      for (let j = 0; j < gen.length; j++) {
        res[i + j] ^= gfMul(gen[j], factor);
      }
    }
  }
  return res.slice(data.length);
}

// Version specs (ECC Level L): [version, size, totalDataCodewords, ecCodewordsPerBlock, alignmentCenters]
const VERSION_SPECS: Array<[number, number, number, number, number[]]> = [
  [1, 21, 19, 7, []],
  [2, 25, 34, 10, [6, 18]],
  [3, 29, 55, 15, [6, 22]],
  [4, 33, 80, 20, [6, 26]],
  [5, 37, 108, 26, [6, 30]],
  [6, 41, 136, 18, [6, 34]],
];

export function generateQrMatrix(text: string): boolean[][] {
  const bytes = Array.from(new TextEncoder().encode(text));
  const spec = VERSION_SPECS.find(([, , dataCw]) => bytes.length + 2 <= dataCw) || VERSION_SPECS[VERSION_SPECS.length - 1];
  const [version, size, totalDataCw, ecPerBlock, align] = spec;

  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };
  pushBits(0b0100, 4); // Byte mode
  pushBits(Math.min(bytes.length, totalDataCw - 2), 8);
  for (let i = 0; i < Math.min(bytes.length, totalDataCw - 2); i++) pushBits(bytes[i], 8);
  pushBits(0, Math.min(4, totalDataCw * 8 - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);
  const padBytes = [0xec, 0x11];
  let padIdx = 0;
  while (bits.length < totalDataCw * 8) {
    pushBits(padBytes[padIdx % 2], 8);
    padIdx++;
  }

  const dataCw: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
    dataCw.push(b);
  }

  let codewords: number[];
  if (version === 6) {
    const b1 = dataCw.slice(0, 68);
    const b2 = dataCw.slice(68, 136);
    const e1 = rsEncode(b1, ecPerBlock);
    const e2 = rsEncode(b2, ecPerBlock);
    codewords = [];
    for (let i = 0; i < 68; i++) codewords.push(b1[i], b2[i]);
    for (let i = 0; i < ecPerBlock; i++) codewords.push(e1[i], e2[i]);
  } else {
    codewords = [...dataCw, ...rsEncode(dataCw, ecPerBlock)];
  }

  const grid: (boolean | null)[][] = Array.from({ length: size }, () => Array(size).fill(null));
  const reserved: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const setModule = (r: number, c: number, val: boolean) => {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      grid[r][c] = val;
      reserved[r][c] = true;
    }
  };

  const placeFinder = (r0: number, c0: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = r0 + dr;
        const c = c0 + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        const inBorder = dr === -1 || dr === 7 || dc === -1 || dc === 7;
        const dark =
          !inBorder &&
          (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
        setModule(r, c, dark);
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  for (let i = 8; i < size - 8; i++) {
    setModule(6, i, i % 2 === 0);
    setModule(i, 6, i % 2 === 0);
  }

  for (const r0 of align) {
    for (const c0 of align) {
      if (reserved[r0][c0]) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dark = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
          setModule(r0 + dr, c0 + dc, dark);
        }
      }
    }
  }

  setModule(size - 8, 8, true);
  // Reserve format info
  for (let i = 0; i < 9; i++) {
    if (!reserved[8][i]) reserved[8][i] = true;
    if (!reserved[i][8]) reserved[i][8] = true;
  }
  for (let i = 0; i < 8; i++) {
    reserved[8][size - 1 - i] = true;
    reserved[size - 1 - i][8] = true;
  }

  // Place data bits (mask 0: (r + c) % 2 === 0)
  const allBits: number[] = [];
  for (const cw of codewords) {
    for (let i = 7; i >= 0; i--) allBits.push((cw >> i) & 1);
  }
  let bitIdx = 0;
  let up = true;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    for (let step = 0; step < size; step++) {
      const r = up ? size - 1 - step : step;
      for (const dc of [0, -1]) {
        const c = col + dc;
        if (!reserved[r][c]) {
          const bit = bitIdx < allBits.length ? allBits[bitIdx++] : 0;
          const masked = (r + c) % 2 === 0 ? bit ^ 1 : bit;
          grid[r][c] = masked === 1;
        }
      }
    }
    up = !up;
  }

  // Format info for ECC L (01), Mask 0 (000) -> 0x77c4 (15 bits)
  const fmt = 0x77c4;
  for (let i = 0; i < 6; i++) {
    const bit = ((fmt >> (14 - i)) & 1) === 1;
    grid[8][i] = bit;
    grid[size - 1 - i][8] = bit;
  }
  grid[8][7] = ((fmt >> 8) & 1) === 1;
  grid[8][8] = ((fmt >> 7) & 1) === 1;
  grid[7][8] = ((fmt >> 6) & 1) === 1;
  grid[size - 7][8] = ((fmt >> 8) & 1) === 1;
  for (let i = 0; i < 6; i++) {
    const bit = ((fmt >> (5 - i)) & 1) === 1;
    grid[5 - i][8] = bit;
    grid[8][size - 6 + i] = bit;
  }
  grid[8][size - 8] = ((fmt >> 7) & 1) === 1;
  grid[8][size - 7] = ((fmt >> 6) & 1) === 1;

  return grid.map((row) => row.map((v) => Boolean(v)));
}

export function generateQrSvg(text: string, cellSize = 6, margin = 4): string {
  const matrix = generateQrMatrix(text);
  const dim = (matrix.length + margin * 2) * cellSize;
  const rects: string[] = [];
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix.length; c++) {
      if (matrix[r][c]) {
        rects.push(`<rect x="${(c + margin) * cellSize}" y="${(r + margin) * cellSize}" width="${cellSize}" height="${cellSize}" fill="#0f172a"/>`);
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" width="${dim}" height="${dim}" shape-rendering="crispEdges"><rect width="${dim}" height="${dim}" fill="#ffffff"/>${rects.join('')}</svg>`;
}

export function downloadQrSvgFile(text: string, filename = 'workezzy-referral-qr.svg') {
  const svg = generateQrSvg(text);
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
