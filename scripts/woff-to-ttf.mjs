// Usage: node scripts/woff-to-ttf.mjs in.woff out.ttf
// The PDF engine (fontkit) can't subset some woff/woff2 files, so the PDF uses
// TTFs rebuilt losslessly from the same Fontsource .woff files the preview uses.
// Lossless WOFF 1.0 -> TTF: inflate each table and rebuild the sfnt wrapper.
import fs from "fs";
import zlib from "zlib";
const [src, dst] = process.argv.slice(2);
const w = fs.readFileSync(src);
const flavor = w.readUInt32BE(4), numTables = w.readUInt16BE(12);
const tables = [];
for (let i = 0; i < numTables; i++) {
  const o = 44 + i * 20;
  const tag = w.toString("latin1", o, o + 4), off = w.readUInt32BE(o + 4), comp = w.readUInt32BE(o + 8), orig = w.readUInt32BE(o + 12), sum = w.readUInt32BE(o + 16);
  const raw = w.subarray(off, off + comp);
  tables.push({ tag, sum, data: comp < orig ? zlib.inflateSync(raw) : Buffer.from(raw) });
}
tables.sort((a, b) => (a.tag < b.tag ? -1 : 1));
let es = 0; while ((1 << (es + 1)) <= numTables) es++;
const sr = (1 << es) * 16;
const head = Buffer.alloc(12 + 16 * numTables);
head.writeUInt32BE(flavor, 0); head.writeUInt16BE(numTables, 4); head.writeUInt16BE(sr, 6); head.writeUInt16BE(es, 8); head.writeUInt16BE(numTables * 16 - sr, 10);
let off = head.length; const bodies = [];
tables.forEach((t, i) => {
  const o = 12 + i * 16;
  head.write(t.tag, o, "latin1"); head.writeUInt32BE(t.sum, o + 4); head.writeUInt32BE(off, o + 8); head.writeUInt32BE(t.data.length, o + 12);
  const pad = (4 - (t.data.length % 4)) % 4;
  bodies.push(t.data, Buffer.alloc(pad)); off += t.data.length + pad;
});
fs.writeFileSync(dst, Buffer.concat([head, ...bodies]));
