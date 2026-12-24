# Summoning Chess 0.9.0 • Multiplayer

This package runs on your own Node.js server or on Cloudflare Workers. Each server has its own player directory and saved games. An invitation works on the server where it was created. The AI and pass-and-play modes work separately with ordinary static hosting.

## Start a local server

Use Node.js 24 and npm. Open a terminal inside the extracted folder containing package.json and run these commands.

    npm ci --omit=dev
    npm start

Open http://127.0.0.1:8732/online.html and use two different browser profiles for a two-player test. For a trusted home network use the command below instead of npm start.

    HOST=0.0.0.0 PORT=8732 npm start

Open the computer’s LAN address on both devices, for example http://192.168.1.25:8732/online.html with your own LAN address. A localhost link only works on the host. Use HTTPS with a trusted reverse proxy and WebSocket upgrade support for internet play. Keep the database out of the site folder. Do not expose the development server directly to the internet. Ctrl+C stops it.

The packaged rules also run with just Node.js 24 using `node online/server.cjs`. When the ws package is unavailable this local fallback checks for changes over HTTP every 2.6 seconds. No Cloudflare account, package or network call is required for self-hosted play.

## Play a game

- **Private** — Choose Arcane or Chaos. The host creates a room and plays White. Share the link or 12-character code privately. The first guest takes Black. A guest can choose a prebuilt Chaos deck before joining. The host determines the mode. No account is required.
- **Player account** — Choose a nickname with 3 to 20 letters, digits or underscores. Leave the key blank and select Create account. Save both the name and the one-time display of your sign-in key in a password manager. The server retains a verifier. There is no email recovery. Use Sign in on another device with that name and key. Your name is visible to opponents.
- **Public** — Sign in, select a mode and choose Find opponent. The first waiting player gets White. Each player chooses a prebuilt deck independently in Chaos. The queue only pairs different signed-in accounts in the same mode. Cancel search to leave. The lobby checks for an opponent every seven seconds while searching. An abandoned unmatched entry becomes ineligible after 25 seconds.
- **Resume** — The server saves each accepted move, spell, response, discard and turn change. Use Save & leave under Game, or reopen Multiplayer later. The connection automatically retries after interruptions. A new connection to the same seat replaces the previous one. An unconfirmed selection stays local and may need to be selected again.
- **Guests** — Return with the same browser profile on the same server. Clearing site data or closing a private browsing session can lose that seat. Sign in before starting for cross-device recovery. Guest seats are separate from account seats. The code alone cannot reclaim an occupied seat.
- **Scope** — The multiplayer board has prebuilt Chaos decks, board play and spell reactions. Custom online decks, online replay, controller and audio parity, rankings, statistics and competitive play are outside this release. AI games and local saves keep their prior behavior. Old 0.8.0 in-memory rooms cannot be recovered.

## Cloudflare setup

Use a separate Workers project for the game. The supplied configuration names it summoning-chess. Check that the chosen name is available in the intended account before publishing. The same Workers URL serves both the site and game connections.

    npm ci
    npm run cloud:check
    npm run cloud:dev

The check builds the site and performs a Wrangler dry run. Open the local address Wrangler prints. To publish deliberately, stop the development server and run these commands in the game folder.

    npx wrangler login
    npx wrangler whoami
    npm run cloud:deploy

Share the HTTPS address Wrangler returns. Use the same origin for both players. Deployment creates two SQLite-backed Durable Object classes, a rate limit binding and static assets. Keep the migrations and Worker identity stable for future updates. Avoid renaming or deleting live Durable Object classes without a data migration. Review usage limits and protect registration from abuse before opening a large public launch.

GitHub Pages can keep serving local matches. Static hosting alone cannot run this multiplayer service. The Multiplayer button on MutantBog’s GitHub Pages site opens the live Worker. Node and Workers builds use their own local multiplayer path. The release includes the source and configuration. No credentials or remote deployment are bundled.

## Operating and testing

The self-hosted server stores data in ~/.summoning-chess/games.sqlite by default. Set SC_DATABASE to change the path. Stop the server before copying its database and any accompanying WAL files. Keep backups private. The Node server is designed for a single running process. Cloudflare storage and the Node database do not automatically synchronize. Hosting can be changed without rewriting the game rules, but transferring existing accounts or matches between providers requires a migration.

Sessions last 30 days. Sign out on shared devices. New account keys and guest seats are random bearer credentials. Use HTTPS. The sign-in session is stored in browser storage. The SQLite service retains account names, hashed credentials, match positions and unfinished invitations until administered by the host. The resume list displays up to 50 recent unfinished account games. Establish a retention and deletion policy before wider public use.

Run `npm test` after installing development dependencies. The optional browser exercise uses Playwright Core and Chromium, with CHROME set to the executable path. Run `node tests/online-browser.cjs` with those tools installed. Set URL to an isolated development server to exercise its real endpoints. Tests create disposable users and rooms. Do not run them against a public account database.

- The build extracts the trusted Arcane and Chaos rules into online/rules.cjs. Run `npm run build` after changing the local rule sources. The Worker uses the resulting static module. Only game assets and browser code are staged in public/.
- online/directory.cjs implements account verification, seat assignment, matchmaking and single-use 30-second socket tickets. online/duel.cjs and online/room.cjs handle authoritative actions, per-side views and versioned saves. Clients receive their own hand and public information.
- online/server.cjs runs SQLite on Node. online/cloudflare.mjs uses one SQLite-backed directory object and one match object per game. It accepts hibernating WebSockets and restores seat information from socket attachments. No recurring in-game polling or heartbeat runs on WebSockets. A one-shot alarm handles Mist expiry. Reconnects retrieve the current saved position. The lobby is shared, so monitor load and storage before scaling.
