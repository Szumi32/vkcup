# VKCup

Strona serwera FiveM Battle Royale / Camp VKCup: sklep, ranking, profil ze statystykami, skrzynka dnia, historia edycji, team. Jeden plik `index.html` plus `assets/`, bez budowania.

## Uruchomienie
Otwórz `index.html` albo wystaw katalog na GitHub Pages / dowolny hosting statyczny.

## Konfiguracja (w `index.html`, obiekt `CONFIG`)
- `discordClientId`: Client ID aplikacji z https://discord.com/developers/applications (OAuth2 > Redirects: adres strony). Bez niego działa tryb demo.
- `statsApi`: adres API ze statystykami graczy (przykład w `stats-api/`). Puste = dane przykładowe z oznaczeniem DEMO.
- `liveUrl`: adres `players.json` serwera FiveM dla licznika graczy online.
- `modes`: tryby gry w statystykach.
- Linki, komenda `connect` i adres płatności są na górze `CONFIG`.

Skrzynka dnia i ranking pokazują dane przykładowe, dopóki nie podepniesz własnego backendu.

## Zawartość
- `index.html`: cała strona (PL / EN / DE).
- `assets/`: grafiki i rendery z Blendera.
- `stats-api/`: przykładowe API statystyk (Node 18+, bez zależności).
- `discord-team.mjs`: pobieranie awatarów zespołu przez bota Discord (wymaga własnego `DISCORD_BOT_TOKEN`).

## Rekrutacja
Zakładka z dwoma podaniami (Media i VK Team). Bez `CONFIG.applyEndpoint` formularz generuje tekst podania do wklejenia w tickecie na Discordzie. Żeby podania trafiały same na kanał, uruchom `apply-api/server.mjs` z `DISCORD_WEBHOOK_URL` w zmiennej środowiskowej i wpisz jego adres w `applyEndpoint`. Adresu webhooka nie wpisuj do `index.html`, bo repo jest publiczne.
