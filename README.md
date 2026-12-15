# Eaglercraft 26.2 Chromebook client

This repository tracks work toward a playable Eaglercraft 26.2 browser client
for Chromebooks with 4 GiB of RAM. It pins the source workspace, records the
Aura reference build, and holds our build automation and patches.

Play: https://thecookinguy.github.io/eaglercraft-26.2-chromebook-client/

## Current status

- The pinned 26.2 Java source compiled successfully with Temurin 25.0.5.1.
- Its asset task packed 19,509 files and verified the pack by round trip.
- A fresh WebAssembly and 89.6 MB standalone HTML build completed successfully.
- GitHub Pages serves that build as `index.html`; its SHA-256 matches the
  published `SHA256SUMS` file.
- The Aura HTML is a separate compiled build; this project does not claim to
  reproduce its customizations.
- OneClient features and Chromebook performance tuning are still future work.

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
