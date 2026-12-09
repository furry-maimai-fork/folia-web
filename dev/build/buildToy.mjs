import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const outDir = path.join(root, 'dist-toy');
const zipPath = path.join(root, 'toy-folia.zip');
const MAX_INDEX_BYTES = 1024 * 1024;

const fail = (message) => {
  console.error(`\n[Toy] ${message}\n`);
  process.exit(1);
};

const env = {
  ...process.env,
  FOLIA_TOY: 'true',
  FOLIA_BASE_PATH: './',
  FOLIA_PWA: 'off',
  FOLIA_NEBBIA_STROKES: 'off',
};

const viteCli = path.join(root, 'node_modules', 'vite', 'bin', 'vite.js');
if (!fs.existsSync(viteCli)) fail('dependencies are missing; run npm ci first');

console.log('[Toy] building dist-toy …');
const build = spawnSync(process.execPath, [viteCli, 'build', '--outDir', 'dist-toy', '--emptyOutDir'], {
  cwd: root,
  env,
  stdio: 'inherit',
});
if (build.error) fail(String(build.error));
if (build.status !== 0) process.exit(build.status ?? 1);

const indexFile = path.join(outDir, 'index.html');
if (!fs.existsSync(indexFile)) fail('dist-toy/index.html is missing');
const index = fs.readFileSync(indexFile, 'utf8');
if (Buffer.byteLength(index, 'utf8') > MAX_INDEX_BYTES) fail('dist-toy/index.html is larger than 1 MB');
if (!index.includes('toy-sdk.js')) fail('the Toy SDK script is missing from index.html');
if (!/src="\.\/assets\//.test(index)) fail('index.html does not reference ./assets (FOLIA_BASE_PATH=./ is required)');
if (fs.existsSync(path.join(outDir, 'sw.js'))) fail('sw.js was emitted; set FOLIA_PWA=off');

const modsDir = path.join(outDir, 'mods');
const modIds = fs.existsSync(modsDir)
  ? fs.readdirSync(modsDir).filter((name) => fs.statSync(path.join(modsDir, name)).isDirectory())
  : [];
if (modIds.length === 0) fail('dist-toy/mods is empty');
for (const id of modIds) {
  if (!fs.existsSync(path.join(modsDir, id, 'client.js'))) fail(`mod ${id} has no client.js`);
}
const mjsFiles = [];
const walkMjs = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkMjs(full);
    else if (entry.name.endsWith('.mjs')) mjsFiles.push(path.relative(outDir, full));
  }
};
walkMjs(modsDir);
if (mjsFiles.length > 0) fail(`bundled mods still contain .mjs files: ${mjsFiles.slice(0, 5).join(', ')}`);

const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n += 1) {
  let value = n;
  for (let k = 0; k < 8; k += 1) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  crcTable[n] = value >>> 0;
}

const crc32 = (buffer) => {
  let value = 0xffffffff;
  for (const byte of buffer) value = crcTable[(value ^ byte) & 0xff] ^ (value >>> 8);
  return (value ^ 0xffffffff) >>> 0;
};

const dosTime = (date) => ((date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1)) & 0xffff;
const dosDate = (date) => (((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate()) & 0xffff;

const files = [];
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.isFile()) files.push(full);
  }
};
walk(outDir);

const chunks = [];
const central = [];
let offset = 0;
for (const file of files) {
  const name = path.relative(outDir, file).split(path.sep).join('/');
  const nameBuffer = Buffer.from(name, 'utf8');
  const data = fs.readFileSync(file);
  const compressed = zlib.deflateRawSync(data, { level: 9 });
  const useDeflate = compressed.length < data.length;
  const body = useDeflate ? compressed : data;
  const method = useDeflate ? 8 : 0;
  const stat = fs.statSync(file);
  const time = dosTime(stat.mtime);
  const date = dosDate(stat.mtime);
  const crc = crc32(data);

  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(0x0800, 6);
  local.writeUInt16LE(method, 8);
  local.writeUInt16LE(time, 10);
  local.writeUInt16LE(date, 12);
  local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(body.length, 18);
  local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(nameBuffer.length, 26);
  local.writeUInt16LE(0, 28);
  chunks.push(local, nameBuffer, body);

  const record = Buffer.alloc(46);
  record.writeUInt32LE(0x02014b50, 0);
  record.writeUInt16LE(20, 4);
  record.writeUInt16LE(20, 6);
  record.writeUInt16LE(0x0800, 8);
  record.writeUInt16LE(method, 10);
  record.writeUInt16LE(time, 12);
  record.writeUInt16LE(date, 14);
  record.writeUInt32LE(crc, 16);
  record.writeUInt32LE(body.length, 20);
  record.writeUInt32LE(data.length, 24);
  record.writeUInt16LE(nameBuffer.length, 28);
  record.writeUInt16LE(0, 30);
  record.writeUInt16LE(0, 32);
  record.writeUInt16LE(0, 34);
  record.writeUInt16LE(0, 36);
  record.writeUInt32LE(0, 38);
  record.writeUInt32LE(offset, 42);
  central.push(record, nameBuffer);

  offset += local.length + nameBuffer.length + body.length;
}

const centralBuffer = Buffer.concat(central);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0);
end.writeUInt16LE(0, 4);
end.writeUInt16LE(0, 6);
end.writeUInt16LE(files.length, 8);
end.writeUInt16LE(files.length, 10);
end.writeUInt32LE(centralBuffer.length, 12);
end.writeUInt32LE(offset, 16);
end.writeUInt16LE(0, 20);

fs.rmSync(zipPath, { force: true });
fs.writeFileSync(zipPath, Buffer.concat([...chunks, centralBuffer, end]));

const sizeMb = (fs.statSync(zipPath).size / 1024 / 1024).toFixed(2);
console.log(`[Toy] dist-toy: ${modIds.length} mods`);
console.log(`[Toy] index.html: ${Buffer.byteLength(index, 'utf8')} bytes`);
console.log(`[Toy] wrote ${path.relative(root, zipPath)}: ${files.length} files, ${sizeMb} MB`);
