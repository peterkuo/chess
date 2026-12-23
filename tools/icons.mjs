// Warm wood Chess crown emblem icon (original artwork for Chess, MIT).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const cell = n / 4;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      // Subtle 4x4 warm maple & walnut chessboard backdrop
      const gx = Math.floor(x / cell);
      const gy = Math.floor(y / cell);
      let color = (gx + gy) % 2 === 0 ? 0xf0d9b5 : 0xb58863;

      // Center calm cedar-green medallion with crisp ivory King silhouette
      const dx = (x + 0.5 - n / 2) / n;
      const dy = (y + 0.5 - n / 2) / n;
      const dist = Math.hypot(dx, dy);
      if (dist <= 0.36) {
        color = 0x3d5a4c;
        if (dist >= 0.325) color = 0xf4ebd6;
        else {
          // Minimalist King cross + crown + base
          const inCross = (Math.abs(dx) < 0.024 && dy > -0.22 && dy < -0.09) ||
                          (Math.abs(dy + 0.165) < 0.022 && Math.abs(dx) < 0.068);
          const inCrown = dy >= -0.09 && dy <= 0.07 && Math.abs(dx) <= (0.125 - (dy + 0.09) * 0.28);
          const inNeck = dy > 0.07 && dy <= 0.13 && Math.abs(dx) <= 0.085;
          const inBase = dy > 0.13 && dy <= 0.20 && Math.abs(dx) <= (0.115 + (dy - 0.13) * 0.45);
          if (inCross || inCrown || inNeck || inBase) color = 0xfaf4e4;
        }
      }
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
