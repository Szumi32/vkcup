// Odbiornik podan rekrutacyjnych VKCup: przyjmuje POST /apply i wysyla je na kanal Discord przez webhook.
// Webhook trzymasz w zmiennej srodowiskowej, wiec nie jest widoczny na stronie.
//   DISCORD_WEBHOOK_URL=... ALLOW_ORIGIN=https://szumi32.github.io node server.mjs
// W index.html: CONFIG.applyEndpoint = 'https://twoja-domena.pl/apply'
import http from 'node:http';

const PORT = process.env.PORT || 8788;
const ORIGIN = process.env.ALLOW_ORIGIN || 'https://szumi32.github.io';
const HOOK = process.env.DISCORD_WEBHOOK_URL;
const hits = new Map(); // ip -> [timestampy]

function limited(ip) {
  const now = Date.now(), list = (hits.get(ip) || []).filter((t) => now - t < 3600_000);
  if (list.length >= 3) { hits.set(ip, list); return true; }
  list.push(now); hits.set(ip, list); return false;
}

http.createServer(async (req, res) => {
  const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type', Vary: 'Origin' };
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
  if (req.method !== 'POST' || req.url !== '/apply') { res.writeHead(404, cors); return res.end(); }
  const ip = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress;
  if (limited(ip)) { res.writeHead(429, cors); return res.end(); }
  let body = ''; for await (const c of req) { body += c; if (body.length > 20000) { res.writeHead(413, cors); return res.end(); } }
  try {
    const { type, message } = JSON.parse(body);
    if (!['media', 'team'].includes(type) || typeof message !== 'string' || message.length < 20 || !HOOK) throw new Error('bad');
    const r = await fetch(HOOK, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'Rekrutacja VKCup', content: message.slice(0, 1900), allowed_mentions: { parse: [] } }) });
    res.writeHead(r.ok ? 200 : 502, cors); res.end();
  } catch (e) { res.writeHead(400, cors); res.end(); }
}).listen(PORT, () => console.log('Rekrutacja VKCup na porcie ' + PORT));
