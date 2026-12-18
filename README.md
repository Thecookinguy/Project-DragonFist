# Project DragonFist

[Play DragonFist 26.2](https://thecookinguy.github.io/Project-DragonFist/)

An independent browser build based on [Stellar Bloom](https://github.com/Thecookinguy/project-stellar-bloom/tree/ff5dfeb).
Choose Multiplayer for UnlimitedSMP via Relay or WSS. Display selects the resolution.
Alt+H toggles the minimal HUD. Ctrl+Shift+H restores a hidden display panel.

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
