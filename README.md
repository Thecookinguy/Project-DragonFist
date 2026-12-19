# Project DragonFist

[Play DragonFist 26.2](https://thecookinguy.github.io/Project-DragonFist/)

An independent browser build based on [Stellar Bloom](https://github.com/Thecookinguy/project-stellar-bloom/tree/ff5dfeb).
Choose Multiplayer for UnlimitedSMP via Relay or WSS.
Alt+H toggles the minimal HUD. Ctrl+Shift+H restores a hidden display panel.

## Distance profiles

Open Display to choose a profile independently of resolution. Apply and reload
before joining a server, or bookmark a profile below.

| Profile | Render distance | Simulation distance |
| --- | ---: | ---: |
| [Dragon Lite](https://thecookinguy.github.io/Project-DragonFist/?profile=lite) | 2 chunks | 2 chunks |
| [Dragon Balanced](https://thecookinguy.github.io/Project-DragonFist/?profile=balanced) | 6 chunks | 4 chunks |
| [Dragon Extreme](https://thecookinguy.github.io/Project-DragonFist/?profile=extreme) | 8 chunks | 6 chunks |

Choose In-game settings for manual control. A profile sets both distances each
time it loads. Multiplayer servers control simulation and how much terrain they send.

## Models, textures and display

Open **Display** before joining a server. Pick a resolution and model detail,
then choose **Apply and reload**. The browser remembers resolution separately
for each project. Bookmark the URL to keep your distance and detail choices.

- **Auto** uses Fast with the Lite profile and Full detail otherwise.
- **Fast** skips interpolation between animated texture frames. It draws at most
  two copies of dropped stacks beyond 12 blocks and one beyond 24. Inventory
  counts, held items, other entities and the original texture pixels stay intact.
- **Full detail** keeps the pack's animation blending and normal stack visuals.
  Both modes reuse baked geometry and cache single-model ground bounds.

Static atlas uploads use batches of at most 128 sprites with a 4 MiB target
for temporary RGBA texture data including mip levels. A larger sprite gets its
own batch. This excludes the atlas itself, source images and browser overhead.
Large packs can still exhaust memory.

All devices can choose Auto, 360p, 540p, 720p, 1080p or Native. Presets fit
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

### Frame rendering and settings

The browser renderer skips empty terrain passes and defers creating the pose stack
for block entities until one is visible. These changes
leave display resolution, pack detail, and draw distances under player control.

During input handling, the game backs up settings immediately and writes the
last snapshot to the mounted browser filesystem after input dispatch finishes.
Run `node --test tests/*.test.js` with Node 24 and Java 25 to check save
coalescing, retry behavior, display choices, atlas batches, and asset loading.

Terrain draws use the standard WebGL binding path. The renderer avoids
empty passes and skips custom index lookups for sections using shared
indices. Entity visibility tests use padded coordinates without allocating
an extra box for each normal check. The experimental terrain VAO cache was
removed after multiplayer measurements showed slower frame times.
