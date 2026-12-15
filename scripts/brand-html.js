#!/usr/bin/env node
"use strict";

const fs = require("node:fs");

const file = process.argv[2];
if (!file) {
  console.error("Usage: node scripts/brand-html.js INPUT_HTML");
  process.exit(2);
}

let html = fs.readFileSync(file, "utf8");
function replaceOnce(before, after) {
  const first = html.indexOf(before);
  if (first < 0 || html.indexOf(before, first + before.length) >= 0) {
    throw new Error(`Expected exactly one branding marker: ${before.slice(0, 80)}`);
  }
  html = html.slice(0, first) + after + html.slice(first + before.length);
}

replaceOnce(
  "<title>Eaglercraft 26.2 u1</title>",
  '<title>Project Stellar Bloom · 26.2</title>\n\t<meta name="theme-color" content="#17102c" />\n\t<meta name="description" content="Project Stellar Bloom: a 26.2 browser client for Chromebooks." />'
);
replaceOnce("Eaglercraft could not continue.", "Project Stellar Bloom could not continue.");
replaceOnce('alt="EaglercraftX Wasm-GC"', 'alt="Project Stellar Bloom"');
replaceOnce("Loading Eaglercraft 26.2 runtime…", "Loading Project Stellar Bloom 26.2…");
replaceOnce("Eaglercraft requires landscape mode on phones.", "Project Stellar Bloom works best in landscape mode.");
replaceOnce(
  '<div id="mojang_stage"',
  '<div style="font:700 18px system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#5c327d;margin:12px 0 8px">Project Stellar Bloom</div>\n\t\t\t\t<div id="mojang_stage"'
);
replaceOnce(
  'window.eaglercraftXOpts = {\n\t\t\tcontainer: "game_frame",',
  'window.eaglercraftXOpts = {\n\t\t\tservers: [\n\t\t\t\t{ name: "UnlimitedSMP (Relay)", addr: "Unlimitedsmp.dedyn.io" },\n\t\t\t\t{ name: "UnlimitedSMP (WSS)", addr: "wss://dol8uzq3t49zd.cloudfront.net/" }\n\t\t\t],\n\t\t\tcontainer: "game_frame",'
);

fs.writeFileSync(file, html);
console.log(`Branded ${file}`);
