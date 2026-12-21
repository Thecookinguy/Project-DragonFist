# Project DragonFist

[Play DragonFist 26.2](https://thecookinguy.github.io/Project-DragonFist/)

An independent browser build based on [Stellar Bloom](https://github.com/Thecookinguy/project-stellar-bloom/tree/ff5dfeb).
Choose Multiplayer for UnlimitedSMP via Relay or WSS.
Alt+H toggles the minimal HUD. Ctrl+Shift+H restores a hidden display panel.

## Automatic profiles

Open **Display** before joining. Auto chooses a profile at launch using approximate
browser memory and logical processor count. These hints stay on the device.
The summary shows render and simulation distances in chunks, resolution and pack detail.

| Profile | Render | Simulation | Resolution limit | Pack detail |
| --- | ---: | ---: | --- | --- |
| [Ultra Lite](https://thecookinguy.github.io/Project-DragonFist/?profile=lite) | 2 | 2 | 540p | Fast |
| [Lite](https://thecookinguy.github.io/Project-DragonFist/?profile=compact) | 4 | 3 | 720p | Fast |
| [Balanced](https://thecookinguy.github.io/Project-DragonFist/?profile=balanced) | 6 | 4 | 900p | Full |
| [Performance](https://thecookinguy.github.io/Project-DragonFist/?profile=extreme) | 8 | 6 | Native | Full |

Auto uses Ultra Lite at 2 GiB or below, or with up to four logical processors
and up to 4 GiB or unknown memory. It uses Lite for other devices with up to
4 GiB, up to six logical processors or unknown processor count. Performance
requires at least 12 logical processors and 8 GiB reported memory. Remaining
devices use Balanced. These are starting points. Browser limits, graphics hardware
and server conditions affect performance.

Override the profile, resolution or pack detail independently and choose
**Apply and reload**. Each project saves its own choices when storage is available.
Explicit URL choices take priority. The legacy profile=lite link keeps its 2/2
distances. Choose **In-game distances** to leave distance control to the game.
Servers control multiplayer simulation and how many chunks they send.
**Reset to Auto** followed by **Apply and reload** clears overrides.

## Models, textures and display

- **Fast** skips interpolation between animated texture frames. It draws at most
  two copies of dropped stacks beyond 12 blocks and one beyond 24. Inventory
  counts, held items, other entities and the original texture pixels stay intact.
- **Full detail** keeps the pack's animation blending and normal stack visuals.
  Both modes reuse baked geometry and cache single-model ground bounds.

Static atlas uploads use batches of at most 128 sprites with a 4 MiB target
for temporary RGBA texture data including mip levels. A larger sprite gets its
own batch. This excludes the atlas itself, source images and browser overhead.
Large packs can still exhaust memory.

All devices can choose Auto, 360p, 540p, 720p, 900p, 1080p or Native. Presets fit
within the selected dimensions and never upscale past native. Higher settings
can reduce FPS or cause a crash. [Launch at Auto](https://thecookinguy.github.io/Project-DragonFist/?auto=1)
to bypass a saved resolution. Ctrl+Shift+H restores the hidden panel.

## Rendering

DragonFist retains the adaptive terrain worker pool, two-chunk web FAST preset,
texture binding cache and uncapped foreground rendering. Its WebGL path reuses
full vertex buffer slices across consecutive draws in a batch and skips duplicate
scissor state within a render pass. It preserves order and per-section uniforms.
The static dragon landscape is a 1280 by 720 menu texture, independent of gameplay resolution.

Incari 26.3 inspired the focus on batching and browser caching. Its binaries,
game assets and code are not included. This build targets 26.2. No FPS target
has been verified on a Chromebook.

## Build

The build workflow checks out [the pinned workspace](https://github.com/kingjoeishere/Eaglercraft-26.2-Workspace/tree/f73bff91f0f0840bc958c09ab536dbba1e146b2e),
applies the scripts and builds standalone HTML on a 16 GB Linux runner.
The Pages workflow applies the browser shell and generates SHA256SUMS.
The published page requests separate world and resource pack database names.
No existing saves are migrated. GitHub Pages sites under one account still
share a browser origin, so use a separate browser profile for full isolation.

## Hosted loader

[Standalone HTML](https://thecookinguy.github.io/Project-DragonFist/DragonFist-26.2.html)
is also available. Save that file for a single-file copy. The main site streams
three gzip-compressed Wasm modules through the browser's native decompressor
and uses separate asset and sound packs. Every component has a content-derived
URL so unchanged files can be reused from the HTTP cache across updates.
Network use depends on browser caching. This changes startup, not the FPS cap.

Display → Show terrain stats displays the last sample published by the terrain
worker pool. The values can stay unchanged when idle. P95 shows the 95th
percentile frame duration in milliseconds when available. Smaller is smoother.
The overlay is off by default and stops polling when switched off.

Run the checks with Node 24 and Java 25 using `node --test tests/*.test.js`.

## Deploy without GitHub

Download [DragonFist-AWS.zip](https://thecookinguy.github.io/Project-DragonFist/DragonFist-AWS.zip)
or share that ZIP directly. Use [AWS Amplify manual deployment](https://docs.aws.amazon.com/amplify/latest/userguide/manual-deploys.html)
with a prebuilt static app. The ZIP root has index.html and data/. Keep both
together. Use the HTTPS site URL, and serve .gz.bin files as binary bytes
without adding a gzip Content-Encoding header for the inner compression.
The browser decompresses that layer. No repository integration or build command
is required. Users still need network access to the game server.
A different hostname uses separate browser storage.

### Custom 3D Models & Textures

Open Options → Video Settings → Quality. The switch starts on. Switch it off and leave Video Settings to reload default visuals without removing your local packs. Local sounds and translations remain active. Built-in and server packs are unchanged. Turn it back on to restore your selected pack visuals. Fast and Full detail remain independent.
