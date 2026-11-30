// Minimalne API statystyk dla strony VKCup. Node 18+, bez zależności.
//   node server.mjs
// Strona wywołuje:  GET /me/stats   z nagłówkiem  Authorization: Bearer <token Discord>
// Serwer pyta Discorda, do kogo należy token, i zwraca statystyki TEGO gracza (nikt nie podejrzy cudzych).
// W index/vkcup.html ustaw:  CONFIG.statsApi = 'https://twoja-domena.pl/me/stats'
import http from 'node:http';
import { readFile } from 'node:fs/promises';

const PORT = process.env.PORT || 8787;
const ORIGIN = process.env.ALLOW_ORIGIN || 'https://vkcup.pl'; // adres, z którego działa strona
const cache = new Map(); // token -> { id, exp }

async function discordId(token) {
  const hit = cache.get(token);
  if (hit && hit.exp > Date.now()) return hit.id;
  const r = await fetch('https://discord.com/api/users/@me', { headers: { Authorization: 'Bearer ' + token } });
  if (!r.ok) return null;
  const u = await r.json();
  cache.set(token, { id: u.id, exp: Date.now() + 60_000 });
  return u.id;
}

// >>> TU PODPINASZ SWOJĄ BAZĘ <<<
// Zwróć obiekt w takim kształcie (klucze w "modes" = id z CONFIG.modes na stronie):
// { modes: { br: { games, wins, kills, deaths, hours, headshots, streak, place }, team: {...}, solo: {...} },
//   recent: [ { t: <timestamp ms>, mode: 'br', place: 1, kills: 8 } ] }
// Przykład dla MySQL (pakiet mysql2):
//   const [rows] = await pool.query('SELECT mode, COUNT(*) games, SUM(place=1) wins, SUM(kills) kills, SUM(deaths) deaths FROM matches WHERE discord_id = ? GROUP BY mode', [id]);
async function loadStats(id) {
  const all = JSON.parse(await readFile(new URL('./stats.json', import.meta.url), 'utf8'));
  return all[id] || null;
}

http.createServer(async (req, res) => {
  const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Headers': 'Authorization, Accept', Vary: 'Origin' };
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
  if (req.method !== 'GET' || new URL(req.url, 'http://x').pathname !== '/me/stats') { res.writeHead(404, cors); return res.end(); }
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token) { res.writeHead(401, cors); return res.end(); }
  try {
    const id = await discordId(token);
    if (!id) { res.writeHead(401, cors); return res.end(); }
    const stats = (await loadStats(id)) || { modes: {}, recent: [] };
    res.writeHead(200, { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(stats));
  } catch (e) {
    res.writeHead(502, cors); res.end();
  }
}).listen(PORT, () => console.log('VKCup stats API na porcie ' + PORT));
