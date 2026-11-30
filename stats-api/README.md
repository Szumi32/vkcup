# Logowanie Discordem i statystyki na stronie VKCup

## 1. Logowanie Discordem
1. https://discord.com/developers/applications > New Application.
2. OAuth2 > Redirects > dodaj adres, pod którym stoi `vkcup.html` (np. `https://vkcup.pl/`).
3. Skopiuj **Client ID** i wklej do `CONFIG.discordClientId` w `vkcup.html`.
Strona używa OAuth2 implicit grant ze scope `identify` (pobiera nick, avatar i ID). Hasła Discorda nigdy do niej nie trafiają.

## 2. Statystyki graczy
Statystyki nie mogą być na samej stronie, tylko w Twojej bazie (FiveM/MySQL). Ten katalog to przykład małego API:
```
node stats-api/server.mjs          # port 8787
```
W `vkcup.html` ustaw `CONFIG.statsApi = 'https://twoja-domena.pl/me/stats'` oraz nazwy trybów w `CONFIG.modes`.
W `loadStats()` w `server.mjs` podepnij zapytania do swojej bazy (komentarz z przykładem MySQL jest w pliku).
Bez `statsApi` strona pokazuje dane przykładowe z oznaczeniem DEMO.
