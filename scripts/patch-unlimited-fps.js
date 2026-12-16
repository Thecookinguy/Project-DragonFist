#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const [optionsFile, inputFile, limiterFile] = process.argv.slice(2);
if (!optionsFile || !inputFile || !limiterFile) {
  throw new Error("Usage: node patch-unlimited-fps.js Options.java PlatformInput.java FramerateLimiter.java");
}

function patch(file, before, after) {
  const original = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const first = original.indexOf(before);
  if (first < 0 || original.indexOf(before, first + before.length) >= 0) {
    throw new Error(`Expected exactly one marker in ${file}: ${before}`);
  }
  fs.writeFileSync(file, original.slice(0, first) + after + original.slice(first + before.length));
}

patch(optionsFile, "Codec.intRange(10, 260),\n      120,", "Codec.intRange(10, 260),\n      260,");
patch(optionsFile, '"options.vsync", true,', '"options.vsync", false,');
patch(inputFile, "public static void setVSync(boolean enable) {", "public static void setVSync(boolean enable) {\n\t\tenable = false; // Browser build runs without a display-refresh cap.");
patch(limiterFile, "FramerateLimiter.framerateLimit = framerateLimit >= 260 ? 0 : Math.max(framerateLimit, 1);",
  "FramerateLimiter.framerateLimit = 0; // Ignore old saved frame limits in the browser build.");
console.log("Browser FPS limit and VSync disabled");
