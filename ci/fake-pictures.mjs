// Tiny stand-ins for the store pictures: only the PNG header says the size and whether there is alpha.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export function fakePng(width, height, colorType = 2, salt = "") {
  const b = Buffer.alloc(33);
  b.write("\x89PNG\r\n\x1a\n", "latin1");
  b.writeUInt32BE(13, 8);
  b.write("IHDR", 12);
  b.writeUInt32BE(width, 16);
  b.writeUInt32BE(height, 20);
  b[24] = 8;
  b[25] = colorType;
  return Buffer.concat([b, Buffer.from(salt)]);
}

export function fakePictures(root, app, sets) {
  for (const set of sets) {
    mkdirSync(join(root, app, set.folder), { recursive: true });
    for (let i = 1; i <= 5; i++) writeFileSync(join(root, app, set.folder, `${i}.png`), fakePng(set.width, set.height, 2, `${set.folder}${i}`));
  }
  mkdirSync(join(root, app, "qr"), { recursive: true });
  writeFileSync(join(root, app, "qr", "sample.png"), fakePng(900, 1000));
}
