/**
 * Genera los íconos (favicon.ico, apple-touch-icon, icon-192/512) desde
 * public/favicon.svg y la imagen para compartir public/og-image.jpg (1200×630).
 * Las tarjetas en WebP de public/images salen de los SVG de design/ (ver README).
 * Uso: node scripts/generate-seo-images.mjs
 * Usa sharp, que ya viene instalado como dependencia de Astro.
 */
import { createRequire } from "node:module";
const sharp = createRequire((process.argv[2] ?? process.cwd()) + "/package.json")("sharp");
import fs from "node:fs";
const root = process.argv[2] ?? process.cwd();
const pub = (p) => `${root}/public/${p}`;

// ── Íconos desde favicon.svg ──
const fav = fs.readFileSync(pub("favicon.svg"));
// apple-touch: cuadrado lleno (iOS redondea las esquinas)
const square = Buffer.from(fav.toString().replace('rx="12"', 'rx="0"'));
await sharp(square, { density: 1200 }).resize(180, 180).png().toFile(pub("apple-touch-icon.png"));
for (const s of [192, 512]) await sharp(fav, { density: 1200 }).resize(s, s).png().toFile(pub(`icon-${s}.png`));
// favicon.ico con PNG de 32 y 48 px dentro
const pngs = await Promise.all([32, 48].map((s) => sharp(fav, { density: 600 }).resize(s, s).png().toBuffer()));
const head = Buffer.alloc(6 + 16 * pngs.length);
head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(pngs.length, 4);
let off = head.length;
pngs.forEach((b, i) => {
  const s = [32, 48][i], e = 6 + i * 16;
  head.writeUInt8(s, e); head.writeUInt8(s, e + 1); head.writeUInt8(0, e + 2); head.writeUInt8(0, e + 3);
  head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6);
  head.writeUInt32LE(b.length, e + 8); head.writeUInt32LE(off, e + 12); off += b.length;
});
fs.writeFileSync(pub("favicon.ico"), Buffer.concat([head, ...pngs]));

// ── Imagen para compartir 1200×630 ──
const W = 1200, H = 630;
const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4fbf2"/><stop offset="1" stop-color="#d7efd3"/></linearGradient>
    <radialGradient id="r" cx="0.78" cy="0.5" r="0.45"><stop offset="0" stop-color="#a3e635" stop-opacity="0.35"/><stop offset="1" stop-color="#a3e635" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  <rect width="${W}" height="${H}" fill="url(#r)"/>
  <text x="80" y="330" font-family="Segoe UI, Arial, sans-serif" font-size="58" font-weight="700" fill="#123523">Tarjeta de crédito</text>
  <text x="80" y="400" font-family="Segoe UI, Arial, sans-serif" font-size="58" font-weight="700" fill="#218b43">Mastercard</text>
  <text x="80" y="462" font-family="Segoe UI, Arial, sans-serif" font-size="27" fill="#3d5a47">De la comunidad Capta, desde tu celular.</text>
  <rect x="80" y="512" width="250" height="50" rx="25" fill="#123523"/>
  <text x="205" y="545" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="23" font-weight="600" fill="#ffffff">captacard.com.mx</text>
</svg>`);
const logo = await sharp(pub("images/logo-capta.png")).resize({ width: 300 }).toBuffer();
const cardW = 490;
const card = await sharp(`${root}/design/capta-card-frente.svg`, { density: 300 }).resize({ width: cardW }).png().toBuffer();
const cm = await sharp(card).metadata();
// esquinas redondeadas de la tarjeta
const mask = Buffer.from(`<svg width="${cm.width}" height="${cm.height}"><rect width="${cm.width}" height="${cm.height}" rx="30" fill="#fff"/></svg>`);
const rounded = await sharp(card).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
const rotated = await sharp(rounded).rotate(-8, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
const rm = await sharp(rotated).metadata();
const PAD = 60;
const sw = rm.width + PAD * 2, sh = rm.height + PAD * 2;
const shadowBlur = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${sw}" height="${sh}"><defs><filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="20"/></filter></defs><g transform="translate(${sw / 2} ${sh / 2}) rotate(-8)"><rect x="${-cm.width / 2}" y="${-cm.height / 2}" width="${cm.width}" height="${cm.height}" rx="30" fill="#0b2a17" fill-opacity="0.32" filter="url(#b)"/></g></svg>`)).png().toBuffer();
const cx = 645, cy = Math.round((H - rm.height) / 2);
await sharp(bg)
  .composite([
    { input: logo, left: 80, top: 110 },
    { input: shadowBlur, left: cx - PAD + 10, top: cy - PAD + 30 },
    { input: rotated, left: cx, top: cy },
  ])
  .flatten({ background: "#ffffff" })
  .jpeg({ quality: 85, mozjpeg: true })
  .toFile(pub("og-image.jpg"));
console.log("ok");
