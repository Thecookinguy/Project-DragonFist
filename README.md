# Eaglercraft 26.2 Chromebook client

This repository tracks work toward a playable Eaglercraft 26.2 browser client
for Chromebooks with 4 GiB of RAM. It pins the source workspace used for the
first build checks, records the Aura reference build, and will hold our client
patches and build automation.

## Current status

- The pinned 26.2 Java source compiled successfully with Temurin 25.0.5.1.
- Its asset task packed 19,509 files and verified the pack by round trip.
- A fresh WebAssembly and HTML build has not completed yet.
- The Aura HTML is a separate compiled build; this project does not claim to
  reproduce its customizations.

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

Produce a reproducible 26.2 HTML from the pinned source, then measure startup,
frame rate, memory, and stability on a real 4 GiB Chromebook. Add performance
changes only after that baseline is recorded.
