// RAUFZEN branding layer (V2)
// Runs locally at deploy time and during code syncs. Safe to re-run.
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const brand = require('./brand.json');

const repo = 'raufzen/RAUFZEN-MD-V2';
const project = 'RAUFZEN-MD-V2';
const sessionApi = 'https://xlicon-sessionid.koyeb.app';

const read = (p) => fs.readFileSync(p, 'utf8');
const write = (p, s) => fs.writeFileSync(p, s);
const join = (...p) => path.join(root, ...p);

// 1) config.js — owner, display name, menu image.
const cfgPath = join('config.js');
let cfg = read(cfgPath);
const ownerJid = `${brand.ownerNumber}@s.whatsapp.net`;
cfg = cfg.replace(/global\.owners\s*=\s*\[[^\]]*\]/, `global.owners = ['${ownerJid}']`);
cfg = cfg.replace(/global\.dev\s*=\s*\[[^\]]*\]/, `global.dev = ['${ownerJid}']`);
cfg = cfg.replace(/global\.ownerName\s*=\s*(['"])[^'"]*\1/, `global.ownerName = '${brand.ownerName}'`);
cfg = cfg.replace(/global\.menuImage\s*=\s*(['"])[^'"]*\1/, `global.menuImage = '${brand.menuImage}'`);
if (!cfg.includes('global.botName')) {
  cfg += `\nglobal.botName = '${brand.botName}';\n`;
} else {
  cfg = cfg.replace(/global\.botName\s*=\s*(['"])[^'"]*\1/, `global.botName = '${brand.botName}'`);
}
write(cfgPath, cfg);

// 2) Scrub old identity from source. Session API host is protected so the
//    pairing service keeps working.
const reps = [
  [/https:\/\/raw\.githubusercontent\.com\/ahmmikun\/XLICON-V2-MD\//g, `https://raw.githubusercontent.com/${repo}/`],
  [/https:\/\/github\.com\/ahmmikun\/XLICON-V2-MD/g, `https://github.com/${repo}`],
  [/https:\/\/github\.com\/ahmmikun/g, 'https://github.com/raufzen'],
  [/ahmmikun/gi, brand.ownerName],
  [/XLICON V2/gi, 'RAUFZEN MD'],
  [/XLICON MD/gi, 'RAUFZEN MD'],
  [/XLICON-V2-MD/g, project],
  [/XLICON/g, 'RAUFZEN'],
  [/Xlicon/g, 'Raufzen'],
  [/xʟɪᴄᴏɴᴠ2/gi, 'ʀᴀᴜғᴢᴇɴ'],
  [/xʟɪᴄᴏɴ/gi, 'ʀᴀᴜғᴢᴇɴ'],
  [/ABZTECH/g, brand.ownerName],
  [/Abztech/g, brand.ownerName],
  [/Aʙᴢᴛᴇᴄʜ/g, brand.ownerName],
  [/xlicon/g, 'raufzen'],
  [/RAUFZEN V2/g, 'RAUFZEN MD'],
];

const textExt = new Set(['.js', '.cjs', '.mjs', '.json', '.md', '.sh', '.yml', '.yaml']);
const skipDirs = new Set(['.git', 'node_modules', 'session', 'database', 'data', 'temp', 'tmp', 'brand']);
const skipFiles = new Set(['README.md', 'LICENSE', 'package-lock.json', 'package.json']);

function scrub(file) {
  const src = read(file);
  const guarded = src.split(sessionApi).join('__SESSION_API__');
  let out = guarded;
  for (const [re, to] of reps) out = out.replace(re, to);
  out = out.split('__SESSION_API__').join(sessionApi);
  if (out !== src) write(file, out);
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!skipDirs.has(entry.name)) walk(p);
      continue;
    }
    if (skipFiles.has(entry.name)) continue;
    if (!textExt.has(path.extname(entry.name))) continue;
    scrub(p);
  }
}

walk(root);

// 3) Rename the plugin file that still carried the old name.
const oldReply = join('plugins', 'XLICON-reply.js');
const newReply = join('plugins', 'RAUFZEN-reply.js');
if (fs.existsSync(oldReply)) {
  if (!fs.existsSync(newReply)) fs.renameSync(oldReply, newReply);
  else fs.rmSync(oldReply);
}

// 4) Remove upstream contribution/security documents.
for (const doc of ['CONTRIBUTING.md', 'SECURITY.md', 'CODE_OF_CONDUCT.md']) {
  const p = join(doc);
  if (fs.existsSync(p)) fs.rmSync(p);
}

// 5) package metadata and process names.
const pkgPath = join('package.json');
const pkg = JSON.parse(read(pkgPath));
pkg.name = 'raufzen-md-v2';
pkg.description = `${brand.botName} V2 — Powerful • Multi Device • Fast | WhatsApp bot`;
pkg.author = brand.ownerName;
pkg.homepage = brand.website;
pkg.repository = { type: 'git', url: `https://github.com/${repo}.git` };
pkg.bugs = { url: `https://github.com/${repo}/issues` };
if (Array.isArray(pkg.keywords)) pkg.keywords = pkg.keywords.map((k) => (/xlicon/i.test(k) ? 'raufzen' : k));
if (pkg.scripts) {
  for (const [k, v] of Object.entries(pkg.scripts)) {
    pkg.scripts[k] = String(v).replace(/Xlicon/g, 'Raufzen').replace(/xlicon/g, 'raufzen');
  }
}
write(pkgPath, JSON.stringify(pkg, null, 2) + '\n');

// 6) Keep lockfile root name in sync.
const lockPath = join('package-lock.json');
if (fs.existsSync(lockPath)) {
  const lock = JSON.parse(read(lockPath));
  lock.name = 'raufzen-md-v2';
  if (lock.packages && lock.packages['']) lock.packages[''].name = 'raufzen-md-v2';
  write(lockPath, JSON.stringify(lock, null, 2) + '\n');
}

// 7) Never commit local secrets.
const giPath = join('.gitignore');
if (fs.existsSync(giPath)) {
  const gi = read(giPath);
  if (!/^\.env$/m.test(gi)) write(giPath, gi.replace(/\s*$/, '\n') + '.env\n');
}

console.log(`[brand] ${brand.botName} ready`);
