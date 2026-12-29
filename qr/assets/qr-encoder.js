/**
 * HP QR · ISO/IEC 18004, modelo 2, versiones 1 a 40.
 * Modo byte, ECI 26 en texto UTF-8 no ASCII y niveles de corrección M y H.
 * La interfaz pública devuelve únicamente la matriz sin margen y sus metadatos.
 */
(() => {
  'use strict';

  // Tablas por versión: palabras de corrección por bloque y cantidad de bloques.
  const tables = {
    M: {
      format: 0,
      ecc: [0,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28],
      blocks: [0,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49]
    },
    H: {
      format: 2,
      ecc: [0,17,28,22,16,22,28,26,26,24,28,24,28,22,24,24,30,28,28,26,28,30,24,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30],
      blocks: [0,1,1,2,4,4,4,5,6,8,8,11,11,16,16,18,16,19,21,25,25,25,34,30,32,35,37,40,42,45,48,51,54,57,60,63,66,70,74,77,81]
    }
  };

  function capacity(v, table) {
    const centers = Math.floor(v / 7) + 2;
    const alignment = v === 1 ? 0 : 25 * centers ** 2 - 10 * centers - 55;
    const available = 16 * v ** 2 + 128 * v + 64 - alignment - (v < 7 ? 0 : 36);
    return Math.floor(available / 8) - table.ecc[v] * table.blocks[v];
  }

  function message(bytes, eci, version, length) {
    const data = new Uint8Array(length);
    let cursor = 0;
    function append(number, count) {
      for (let i = count - 1; i >= 0; i--, cursor++) {
        data[cursor >> 3] |= ((number >> i) & 1) << (7 - cursor % 8);
      }
    }
    if (eci) { append(7, 4); append(26, 8); }
    append(4, 4);
    append(bytes.length, version < 10 ? 8 : 16);
    bytes.forEach(byte => append(byte, 8));
    // Los primeros cuatro ceros libres terminan el segmento.
    const start = Math.ceil((cursor + 4) / 8);
    for (let i = start; i < length; i++) data[i] = (i - start) % 2 ? 0x11 : 0xec;
    return data;
  }

  // Reed–Solomon sobre GF(256), polinomio primitivo x^8+x^4+x^3+x^2+1.
  function product(a, b) {
    let value = 0;
    while (b) {
      if (b & 1) value ^= a;
      a = (a << 1) ^ (a & 128 ? 0x11d : 0);
      b >>= 1;
    }
    return value;
  }

  function interleave(data, count, degree) {
    let polynomial = [1];
    let root = 1;
    for (let i = 0; i < degree; i++) {
      const expanded = [...polynomial, 0];
      polynomial.forEach((value, j) => { expanded[j + 1] ^= product(value, root); });
      polynomial = expanded;
      root = product(root, 2);
    }
    const blocks = [], checks = [];
    const short = Math.floor(data.length / count);
    let offset = 0;
    for (let i = 0; i < count; i++) {
      const size = short + Number(i >= count - data.length % count);
      const block = data.subarray(offset, offset + size);
      offset += size;
      const check = new Uint8Array(degree);
      for (const byte of block) {
        const factor = byte ^ check[0];
        check.copyWithin(0, 1);
        check[degree - 1] = 0;
        for (let j = 0; j < degree; j++) check[j] ^= product(polynomial[j + 1], factor);
      }
      blocks.push(block);
      checks.push(check);
    }
    const words = [];
    for (const group of [blocks, checks]) {
      for (let i = 0; i < group[count - 1].length; i++) {
        for (const block of group) if (i < block.length) words.push(block[i]);
      }
    }
    return words;
  }

  function bch(value, degree, generator) {
    let remainder = value << degree;
    for (let i = 31 - Math.clz32(remainder); i >= degree; i--) {
      if ((remainder >>> i) & 1) remainder ^= generator << (i - degree);
    }
    return (value << degree) | remainder;
  }

  function format(grid, level, mask) {
    const bits = bch((level << 3) | mask, 10, 0x537) ^ 0x5412;
    const n = grid.length;
    for (let i = 0; i < 15; i++) {
      const bit = (bits >> i) & 1;
      grid[i < 6 ? i : i < 8 ? i + 1 : n - 15 + i][8] = bit;
      grid[8][i < 8 ? n - 1 - i : i === 8 ? 7 : 14 - i] = bit;
    }
    grid[n - 8][8] = 1;
  }

  function frame(version) {
    const n = 17 + 4 * version;
    const grid = Array.from({length: n}, () => new Int8Array(n).fill(-1));
    function target(cx, cy, radius) {
      for (let y = Math.max(0, cy - radius); y <= Math.min(n - 1, cy + radius); y++) {
        for (let x = Math.max(0, cx - radius); x <= Math.min(n - 1, cx + radius); x++) {
          const d = Math.max(Math.abs(x - cx), Math.abs(y - cy));
          grid[y][x] = Number(radius === 4 ? d !== 2 && d !== 4 : d !== 1);
        }
      }
    }
    target(3, 3, 4);
    target(n - 4, 3, 4);
    target(3, n - 4, 4);
    if (version > 1) {
      const count = 2 + Math.floor(version / 7);
      const step = version === 32 ? 26 : 2 * Math.ceil((n - 13) / (2 * (count - 1)));
      const centers = [6];
      for (let i = 2; i <= count; i++) centers.push(n - 7 - step * (count - i));
      for (const y of centers) for (const x of centers) if (grid[y][x] < 0) target(x, y, 2);
    }
    for (let i = 8; i < n - 8; i++) {
      if (grid[6][i] < 0) grid[6][i] = grid[i][6] = 1 - i % 2;
    }
    if (version >= 7) {
      const bits = bch(version, 12, 0x1f25);
      for (let i = 0; i < 18; i++) {
        const x = n - 11 + i % 3, y = Math.floor(i / 3);
        grid[y][x] = grid[x][y] = (bits >> i) & 1;
      }
    }
    format(grid, 0, 0);
    return grid;
  }

  const masks = [
    (x,y) => (x+y)%2, (x,y) => y%2, x => x%3, (x,y) => (x+y)%3,
    (x,y) => ((y>>1)+Math.floor(x/3))%2, (x,y) => (x*y)%2+(x*y)%3,
    (x,y) => ((x*y)%2+(x*y)%3)%2, (x,y) => ((x+y)%2+(x*y)%3)%2
  ];

  // Penalizar secuencias largas, cuadros sólidos, falsos localizadores y desequilibrio.
  function penalty(grid) {
    const n = grid.length;
    let score = 0, dark = 0;
    for (let y = 0; y < n; y++) {
      for (let pass = 0; pass < 2; pass++) {
        let prev = -1, run = 0, pattern = 0;
        for (let x = 0; x < n; x++) {
          const color = pass ? grid[x][y] : grid[y][x];
          run = color === prev ? run + 1 : 1;
          if (run >= 5) score += run === 5 ? 3 : 1;
          pattern = (pattern << 1 | color) & 2047;
          if (x >= 10 && (pattern === 0x05d || pattern === 0x5d0)) score += 40;
          if (!pass) {
            dark += color;
            if (x && y && prev === color && grid[y-1][x] === color && grid[y-1][x-1] === color) score += 3;
          }
          prev = color;
        }
      }
    }
    return score + 10 * Math.floor(Math.abs(20 * dark / (n * n) - 10));
  }

  function encode(text, level = 'M') {
    const table = tables[level];
    if (!table || !text) throw new Error('Falta el contenido o el nivel de corrección.');
    const bytes = new TextEncoder().encode(text);
    const eci = bytes.length !== text.length;
    let v = 1;
    while (v <= 40 && bytes.length * 8 + (eci ? 12 : 0) + (v < 10 ? 12 : 20) > capacity(v, table) * 8) v++;
    if (v > 40) throw new RangeError('El contenido es demasiado largo. Acorta los datos para crear un QR legible.');
    const data = message(bytes, eci, v, capacity(v, table));
    const words = interleave(data, table.blocks[v], table.ecc[v]);
    const base = frame(v), n = base.length;
    let best = Infinity, matrix;
    masks.forEach((mask, index) => {
      const grid = base.map(row => row.slice());
      let cursor = 0, up = true;
      for (let col = n - 1; col > 0; col -= 2) {
        if (col === 6) col--;
        for (let row = 0; row < n; row++) {
          const y = up ? n - 1 - row : row;
          for (let x = col; x >= col - 1; x--) {
            if (grid[y][x] !== -1) continue;
            const bit = (words[cursor >> 3] >> (7 - cursor % 8)) & 1;
            grid[y][x] = bit ^ Number(mask(x,y) === 0);
            cursor++;
          }
        }
        up = !up;
      }
      format(grid, table.format, index);
      const score = penalty(grid);
      if (score < best) { best = score; matrix = grid; }
    });
    return {matrix, version: v, level, size: n};
  }
  window.HPQR = Object.freeze({encode});
})();
