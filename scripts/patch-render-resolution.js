#!/usr/bin/env node
"use strict";

const fs = require("node:fs");

const [inputFile, runtimeFile] = process.argv.slice(2);
if (!inputFile || !runtimeFile) {
  throw new Error("Usage: node patch-render-resolution.js PlatformInput.java PlatformRuntime.java");
}

// Keep canvas creation and later resize calculations on the same scale.
// The CSS canvas remains full size; only its backing resolution is capped.
const cappedRatio = "var d=win.devicePixelRatio||1;" +
  "if(/[?&]fullresolution(?:[=&]|$)/.test(win.location.search))return d;" +
  "var p=win.document.getElementById('game_frame');" +
  "var w=(p&&p.clientWidth)||win.innerWidth||1280;" +
  "var h=(p&&p.clientHeight)||win.innerHeight||720;" +
  "return Math.max(0.1,Math.min(d,1280/w,720/h));";

function replaceOnce(file, oldText, newText) {
  const source = fs.readFileSync(file, "utf8");
  const start = source.indexOf(oldText);
  if (start < 0 || source.indexOf(oldText, start + oldText.length) >= 0) {
    throw new Error(`Expected one device pixel ratio definition in ${file}`);
  }
  fs.writeFileSync(file, source.slice(0, start) + newText + source.slice(start + oldText.length));
}

replaceOnce(inputFile,
  '@JSBody(params = { "win" }, script = "return (typeof win.devicePixelRatio === \\"number\\") ? win.devicePixelRatio : 1.0;")',
  `@JSBody(params = { "win" }, script = "${cappedRatio}")`);
replaceOnce(runtimeFile,
  '@JSBody(params = { "win" }, script = "return win.devicePixelRatio || 1.0;")',
  `@JSBody(params = { "win" }, script = "${cappedRatio}")`);

console.log("Capped browser canvas backing resolution at 1280x720");
