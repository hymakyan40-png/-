# EXTREME RACING 3D

Mobile-first browser racing prototype with:
- 3D city environment and a separate circuit scene
- Touch steering, accelerator and brake; keyboard controls for desktop
- Three selectable car styles
- Optional Socket.IO multiplayer rooms (up to 8 connected clients)
- Health endpoint for hosting checks

## Run locally
Requires Node.js 18 or newer.

```bash
npm install
npm start
```
Open `http://localhost:3000`.

## Deploy on Bonto / Node hosting
- Project root: repository root
- Build command: `npm install`
- Start command: `npm start`
- Port: use the platform-provided `PORT` environment variable (server listens on `process.env.PORT`, fallback 3000)
- Health check: `/health`
- Runtime: Node.js 18+

For online play, the host must support persistent Node.js processes and WebSocket connections. Use the same public URL for both players and enter the same room code. Leave room code blank to join the `QUICK` room.

## Important status
This is a playable starter/release-candidate foundation, not a finished AAA game. The multiplayer layer synchronizes player positions but does not yet provide authoritative physics, accounts, saved progression, anti-cheat, or a matchmaking service. Driving and collisions are currently lightweight prototype behavior. Test with two devices on the deployed host before sharing publicly.

## Assets and licenses
The current build uses original Three.js procedural geometry and materials; it does not bundle third-party car models or textures. Three.js is loaded from jsDelivr at runtime. The Google Fonts stylesheet is optional; system fonts remain available as fallback.
