# TwinTrek

TwinTrek is a landscape co-op adventure game for two players. Explore five themed maps, solve environmental tasks, and reach each map's exit together. Play solo by controlling both characters, join a public match, or create a private room to play with a friend. The web game is served by FastAPI; an Android app wraps the game in a WebView and bundles web assets for offline solo play.

## Contents

- [Features](#features)
- [Run the web game locally](#run-the-web-game-locally)
- [Optional services and configuration](#optional-services-and-configuration)
- [Project structure](#project-structure)
- [How the app fits together](#how-the-app-fits-together)
- [Android app](#android-app)
- [Deploy the web server](#deploy-the-web-server)
- [Known limitations](#known-limitations)

## Features

- Five maps: Lantern Village, Whisperfang Wilds, Namma Nagara (city), The Lost Desert Kingdom, and Frostbite Lake.
- Solo play, public matchmaking, and private two-player rooms. Room codes are four characters.
- Keyboard and touch controls, co-op tasks, checkpoints, progression, character customization, and in-game audio.
- Optional player accounts, profiles, saved progress, friends, chat, and reporting. When account storage is not configured, guest play remains available.
- WebSocket-based game and lobby connections; optional peer-to-peer voice chat.
- An Android WebView client with a bundled offline homepage for solo play.

## Run the web game locally

Requirements: Python 3.10 or newer and pip.

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

Open <http://localhost:8000>. To try co-op locally, open a second browser tab or device, choose **Private room** in one, then join using its room code in the other. Devices on the same network can use `http://YOUR-COMPUTER-IP:8000`. Public matching and account-backed features require the corresponding services and a reachable server.

## Optional services and configuration

The app reads configuration from environment variables; there is no checked-in `.env` file. Set secrets in your shell, deployment platform, or a local untracked environment file.

| Variable | Purpose |
| --- | --- |
| `PORT` | HTTP port; defaults to `8000` in the Docker image. |
| `MONGODB_URI` | MongoDB connection URI. Enables accounts, saved progress, social features, and moderation records. Without it, account endpoints are unavailable and the game can be played as a guest. |
| `CONTACT_EMAIL` | Receives player reports; also shown on the privacy and account-deletion pages. |
| `BREVO_API_KEY` | Optional Brevo email API key for account email and report delivery. |
| `SMTP_USER`, `SMTP_PASS` | Alternative SMTP credentials for sending account email. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_FROM` | Optional SMTP settings; host defaults to `smtp.gmail.com`, port to `587`, and sender to `SMTP_USER`. |
| `SITE_URL` | Public base URL used to create moderation links. If unset, the app uses `KOYEB_PUBLIC_DOMAIN` when available. |
| `KOYEB_PUBLIC_DOMAIN` | Public host fallback used when constructing moderation links. |
| `KOYEB_REGION`, `SERVER_NAME` | Optional matchmaking region and display name. `SERVER_NAME` overrides the region-derived name. |
| `TURN_URL`, `TURN_USER`, `TURN_PASS` | Optional TURN server settings to help voice connections when direct peer-to-peer connectivity is unavailable. STUN is configured by default. |
| `DEV_ID` | Optional developer-mode unlock ID. Keep it private. |

MongoDB is only required for persistent accounts and social features; without it, the server still supports guest sessions and room-based play. Email settings are needed for password recovery and report notifications. Voice chat may need TURN settings depending on player networks.

## Project structure

```text
app/
  main.py                 FastAPI app, page routes, static files, versioning
  routes/
    accounts.py           Accounts, sessions, profiles, friends, messages, email
    adventure.py          Game rooms, matchmaking, WebSockets, voice, reports
    moderation.py         Report notifications and signed ban/unban links
    wordfilter.py         Player-text filtering
  templates/              Game, login, privacy, and account-deletion pages
  static/
    css/                  Game and login styling
    images/                App icons
    js/
      assets/              Procedural texture creation
      characters/          Character models and appearance variants
      core/                Scene, runtime state, rendering, version checks
      levels/              Shared builders and map-specific scripts
        lantern-village/
        jungle/
        city/
        desert/
        snow/
      mechanics/            Controls, collision, physics, progression, audio
      objects/              Shared platforms, hazards, gates, checkpoints, props
      ui/                   Menus, matchmaking, shop, profiles, social, voice UI
      world/                Shared environment and terrain
    sw.js                  Network-first navigation fallback
android/
  app/                     Native Android shell and bundled web assets
branding/                  Source branding images
Dockerfile                 Container image for the FastAPI server
requirements.txt           Python dependencies
```

## How the app fits together

`app/main.py` creates the FastAPI application, mounts `/static`, serves the HTML pages, and registers the account, adventure, and moderation routers. It adds a version query to local JavaScript and CSS URLs so clients fetch changed game files after an update. The main game page is `app/templates/index.html`; it loads classic JavaScript files in dependency order, so keep its script references in sync when moving or adding scripts.

The browser game is built with Three.js. `app/static/js/game.js` coordinates shared global state and gameplay, while files in `core/`, `mechanics/`, `objects/`, `world/`, and `ui/` provide the systems used by every map. The five map folders contain map definitions and map-specific world/task extensions. `level-builder.js` and `build-level.js` are shared and stay at the `levels/` root. Keep each map's scripts grouped in its folder and preserve their order in the HTML template.

The `/adv`, `/voice`, and `/lobby` WebSockets handle co-op gameplay, voice signaling, and lobby/social presence. Account and social APIs live under `/api`. Room state is kept in the server process's memory; MongoDB stores account-related data when configured.

## Android app

The native app lives in `android/` and hosts the game in a fullscreen landscape WebView. Its `GAME_URL` and `GAME_HOST` are defined in `android/app/build.gradle.kts`; update them when targeting a different server. The current Kotlin shell serves bundled assets for offline play and delegates online API requests to the configured game server.

The Android frontend under `android/app/src/main/assets/web/` is a bundled copy, not the source of truth. Gradle's `syncWebAssets` task copies the web template and static assets from `app/` before Android asset merging. Edit the `app/` copy, then build the Android app to sync it. Three.js and font files used by the Android shell are bundled under `android/app/src/main/assets/vendor/`.

To build a debug APK, install a compatible JDK and Android SDK, then run:

```sh
cd android
./gradlew assembleDebug
```

The output is under `android/app/build/outputs/apk/debug/`. A release signing keystore is not included in the repository; configure signing credentials securely before making a release build.

## Deploy the web server

### Docker

Build and run the included image:

```sh
docker build -t twintrek .
docker run --rm -p 8000:8000 -e PORT=8000 twintrek
```

Pass optional configuration (especially `MONGODB_URI` and email settings, if needed) through the container environment. The image uses one Uvicorn worker.

### Reverse proxy or hosting platform

Run Uvicorn with one worker behind an HTTPS reverse proxy, and forward WebSocket upgrade requests. The server must be reachable over HTTPS for production WebView use and secure cookies. The container respects the hosting platform's `PORT` variable.

**Run a single server worker and a single instance.** Match rooms, waiting players, and lobby presence are process-local in-memory state; multiple workers or replicas cannot share them, and active rooms are lost when the process restarts. Persistent accounts use MongoDB but this does not make room state persistent.

## Known limitations

- There is no automated test suite currently included.
- Public matchmaking, multiplayer rooms, and social presence depend on a reachable, single-instance server. Voice reliability can require a TURN service.
- Accounts and persistent social data require MongoDB. Email features require Brevo or SMTP configuration.
- Android offline support is intended for solo play; online features require connectivity and the configured backend.
- The Android asset folder is generated from `app/` during Gradle builds; avoid editing only the bundled copy.
