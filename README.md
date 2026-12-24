# Padel tournament

A static site: no build step. It uses the Firebase project `padel-tournament-cmc` (Anonymous sign-in and Realtime Database).

## Run locally

```sh
python3 -m http.server 5173 --bind 127.0.0.1
```

Open http://localhost:5173. This uses the live database. To work offline in one browser, set `window.FIREBASE_CONFIG = null` in `config.js`.

## Go live

1. After changing `database.rules.json`, publish it with `firebase deploy --only database`.
2. Deploy the folder to Netlify (drag and drop works), then add the Netlify domain under **Authentication → Settings → Authorised domains**.

The Firebase web config is safe to publish. The rules are what protect the data: only the browser that created a tournament can score it, and players can only add or change themselves before it starts.

## Good to know

- Create the tournament on the browser connected to the TV and use that same browser all night, because it is the host.
- Private windows forget the host when closed.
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
