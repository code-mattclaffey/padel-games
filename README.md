# Padel tournament

A static site: no build step. It uses the Firebase project `padel-tournament-cmc` (Anonymous sign-in and Realtime Database).

## Run locally

```sh
python3 -m http.server 5173 --bind 127.0.0.1
```

Open http://localhost:5173. This uses the live database. The Firebase settings are environment variables. Copy `.env.example` to `.env`, fill it in, then run `node --env-file=.env scripts/write-config.mjs` to make `config.js`. Neither file is committed. Without `config.js` the app runs in preview mode, in one browser.

## Go live

1. After changing `database.rules.json`, publish it with `firebase deploy --only database`.
2. The site is https://padel-games.netlify.app. If the address changes, update it in `index.html`, `robots.txt` and `sitemap.xml`.

On Netlify, `scripts/write-config.mjs` writes `config.js` from `FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN`, `FIREBASE_DATABASE_URL`, `FIREBASE_PROJECT_ID` and `FIREBASE_APP_ID`.

Browsers have to download the Firebase web config, so it is visible on the live site. The rules are what protect the data: once a tournament has started, anyone with its link can add scores, move to the next game, add games and finish the tournament. Only the browser that created it can start it or change anything else, and players can only add or change themselves before it starts.

## Good to know

- The browser that creates the tournament is the host. It starts the tournament and skips games. Any device with the link can add scores, so a tablet by the courts works well.
- Private windows forget the host when closed.
- Choose how many players are coming; there is always one game fewer than players. The + at the end of the games row adds more, up to 24. If fewer turn up, the number of games follows when you press Start.
- The row at the top shows every game and who rests in it. Tap a game to switch to it, for example one where a late player is resting. Skipped games come back round at the end.
- Players are ranked on average points per game, then wins, so resting costs nothing.
- `schedule.js` holds the fair draws for 4 to 13 players on 1 to 3 courts.

## Home screen app

- On iPhone, use Share → Add to Home Screen in Safari. On Android, use Install app in the Chrome menu. Both need the deployed HTTPS site.
- An iPhone home screen app keeps its own storage, separate from Safari. Create and host the tournament in the same one.
- `sw.js` keeps a copy of the app so it opens offline. When adding a file the start screen needs, add it to `SHELL`.
- `icons/icon.svg` is the source artwork. The PNGs and `favicon.ico` are exported from it.

## Themes

- Pick a theme from the dropdown when creating a tournament, or in the lobby. It is saved with the tournament, so every phone matches the TV.
- `/` starts in the padel theme and `/christmas` starts in the Christmas one.
- To add a theme, add an entry to `themes.js` and a matching `[data-theme=...]` colour block in `style.css`. For its own path, copy the `christmas` folder and change the two names inside.
