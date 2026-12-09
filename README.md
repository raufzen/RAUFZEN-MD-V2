# RAUFZEN MD BOT V2

**Powerful • Multi Device • Fast** — a WhatsApp bot built and maintained by **RAUFZEN**.

[![Website](https://img.shields.io/badge/website-raufzen.github.io-111?style=for-the-badge&logo=googlechrome&logoColor=white)](https://raufzen.github.io)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![License](https://img.shields.io/badge/license-MIT-blue?style=for-the-badge)](./LICENSE)

---

## Features

- Multi-device WhatsApp pairing (pair code, no QR needed)
- Large command set with a plugin architecture (`plugins/`)
- Group admin tools — kick, promote, mute, tagall, antilink
- AI chat, downloader, sticker maker, image tools and games
- Auto-updating: new bot code is pulled in every 6 hours
- Runs on a small VPS (512 MB RAM is enough)

## Requirements

- Node.js **20 or newer**
- npm
- 512 MB RAM minimum (1 GB recommended)
- Linux / ARM64 or x86_64

## Quick start

```bash
git clone https://github.com/raufzen/RAUFZEN-MD-V2.git
cd RAUFZEN-MD-V2
npm install
npm start
```

Create `.env` and fill in:

| Variable | What it is |
|---|---|
| `SESSION_ID` | Your pairing session id (keep it secret) |
| `PAIRING_NUMBER` | WhatsApp number to pair, digits with country code |
| `PREFIX` | Command prefix, default `.` |

Pair from the console, then send `.menu` in WhatsApp.

## Run 24/7

```bash
npm install -g pm2
pm2 start index.js --name raufzen-md-v2
pm2 save && pm2 startup
```

## Automatic updates

`.github/workflows/code-sync.yml` pulls new bot code into this repo every 6 hours.
On your server, pull and restart:

```bash
git pull && npm install && pm2 restart raufzen-md-v2
```

Or use the included deploy script, which pulls, re-applies branding and restarts:

```bash
bash brand/deploy.sh
```

## Branding

All branding lives in [`brand/brand.json`](./brand/brand.json) — name, owner,
website, channel and group links. Change it in one place, run `node brand/apply.js`,
and the bot follows.

## Security

- Never commit `.env`, `session/` or `database/`.
- Rotate your pairing session if it ever leaks.
- Keep the bot owner number private.

## License

MIT — see [`LICENSE`](./LICENSE).

---

**RAUFZEN MD BOT** · Owner **RAUFZEN** · <https://raufzen.github.io>
