import { readFileSync, writeFileSync } from 'node:fs';
for (const nome of ['screenshot-desktop.png', 'screenshot-desktop-en.png']) {
  const buf = Buffer.from(readFileSync(`assets-b64/${nome}.b64`, 'utf8'), 'base64');
  if (buf.subarray(0, 4).toString('hex') !== '89504e47') throw new Error(`PNG invalido: ${nome}`);
  writeFileSync(nome, buf);
}
