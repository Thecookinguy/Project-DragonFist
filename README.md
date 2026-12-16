# Project Stellar Bloom

Project Stellar Bloom tracks work toward a playable 26.2 browser client
for Chromebooks with 4 GiB of RAM. It pins the source workspace, records the
Aura reference build, and holds our build automation and patches.

Play: https://thecookinguy.github.io/project-stellar-bloom/

## Current status

- The pinned 26.2 Java source compiled successfully with Temurin 25.0.5.1.
- Its asset task packed 19,509 files and verified the pack by round trip.
- A fresh WebAssembly and 89.6 MB standalone HTML build completed successfully.
- GitHub Pages serves that build as a branded `index.html`; its SHA-256 matches
  the published `SHA256SUMS` file.
- The Aura HTML is a separate compiled build; this project does not claim to
  reproduce its customizations.
- OneClient feature porting and further Chromebook performance tuning are still future work.
- The browser canvas is capped at 1920×1080 backing pixels on higher-memory systems, 800×450 when Chrome reports 4 GiB or less, and 640×360 at 2 GiB or less or on small 4-core devices such as the Lenovo 500e Gen 2. Add `?balanced` for 1280×720, `?lite` for 960×540, `?ultralite` for 640×360, or `?fullresolution` to render at the original device-pixel resolution. The web FAST preset uses a 2 chunk view and simulation distance, turns clouds off, and lowers mipmaps. You can raise graphics settings in Options. No fixed FPS is guaranteed across devices.
- The Display quality control at the top right lets players choose Auto, Performance, Clear, Balanced, or Native resolution. It remembers the choice in that browser and reloads the game when changed.
- The browser title screen uses a static Stellar Bloom gradient and wordmark instead of the rotating panorama; the regular Singleplayer, Multiplayer, Options, and Credits actions remain. The startup curtain uses an original star mark and a simple fade, with no copied One Client artwork or continuous animation.
- The browser build starts with unlimited FPS and VSync off. It also ignores saved FPS caps from older builds. The browser or operating system may still throttle a hidden tab, and idle behavior is separate from active gameplay.
- The WebGL2 texture state patch caches the mip range for each texture object. Model and terrain draws keep their textures and mip levels while avoiding repeated `texParameteri` calls when a view's mip range is unchanged. Its FPS effect needs a live comparison.
- Pointer Lock input discards the first relative mouse event after lock is regained and isolated movement spikes larger than the browser viewport can plausibly produce in one event. Normal mouse sensitivity remains adjustable in Options.
- On December 15, 2026, a Chromium in-app browser test on the deployed build reached 60 FPS while moving in the UnlimitedSMP WSS lobby after initial chunk loading. The same test saw a short loading spike. This is one environment and one scene; Chrome on the user's PC and a 4 GiB Chromebook have not yet been measured on this build.

## Featured server

The Multiplayer screen includes two UnlimitedSMP entries:

- **UnlimitedSMP (Relay):** `Unlimitedsmp.dedyn.io` through the client's
  configured Minecraft relay.
- **UnlimitedSMP (WSS):** `wss://dol8uzq3t49zd.cloudfront.net/` as a direct
  EaglerX WebSocket connection.

The normal host resolves and accepts TCP connections on port 25565. The WSS
endpoint accepts a WebSocket handshake. The WSS entry was joined in the
deployed client for a short performance test; longer session stability remains
unverified.

## Source pin

Upstream: https://github.com/kingjoeishere/Eaglercraft-26.2-Workspace

Commit: `f73bff91f0f0840bc958c09ab536dbba1e146b2e`

The source workspace is large and is fetched separately. It is not copied into
this repository. Its `GUIDE.md` documents Java 25 and the standalone build.

## Aura reference

Repository: https://github.com/koolaidguyhey/26.2isaura

The ZIP provided for this project contained a single 75,535,996-byte HTML file.
Its SHA-256 is `cc7fba1571ba5cc63112790ae38f83709e1ea49eba6249c433b8b42e0c88cc1a`.
The HTML matches that repository's `index.html` byte for byte.

## Next milestone

Measure startup, frame rate, memory, and stability on a real 4 GiB Chromebook.
Then add the requested OneClient features and targeted performance changes.
