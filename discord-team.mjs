// Pobiera nazwy i awatary VK Teamu z Discorda po ID i zapisuje team.json oraz assets/team/*.
// Uruchom w folderze ze stroną (Node 18+):
//   $env:DISCORD_BOT_TOKEN = "token_bota"; node discord-team.mjs
// Token bota nie trafia do strony ani do pliku. team.json ładuje się przy starcie strony i nadpisuje nazwy i awatary.
import { mkdir, writeFile } from 'node:fs/promises';

const TOKEN = process.env.DISCORD_BOT_TOKEN;
if (!TOKEN) { console.error('Ustaw zmienną DISCORD_BOT_TOKEN.'); process.exit(1); }

const MEMBERS = [
  { id: '445252605178806302', role: 'Project Leader' },
  { id: '1122117670884605952', role: 'Project Leader' },
  { id: '1258367648643940454', role: 'Developer' },
  { id: '517055479608770560', role: 'Developer' }
];

await mkdir('assets/team', { recursive: true });
const out = [];
for (const m of MEMBERS) {
  const res = await fetch(`https://discord.com/api/v10/users/${m.id}`, { headers: { Authorization: `Bot ${TOKEN}` } });
  if (!res.ok) { console.error(`ID ${m.id}: błąd ${res.status}`); continue; }
  const u = await res.json();
  let avatar = null;
  if (u.avatar) {
    const ext = u.avatar.startsWith('a_') ? 'gif' : 'png';
    const img = await fetch(`https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.${ext}?size=256`);
    await writeFile(`assets/team/${u.id}.${ext}`, Buffer.from(await img.arrayBuffer()));
    avatar = `assets/team/${u.id}.${ext}`;
  }
  out.push({ id: u.id, name: u.global_name || u.username, role: m.role, avatar });
  console.log(`OK ${u.id} -> ${u.global_name || u.username}`);
}
await writeFile('team.json', JSON.stringify(out, null, 2));
console.log('Zapisano team.json');
