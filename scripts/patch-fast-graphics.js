#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const file = process.argv[2];
if (!file) throw new Error("Usage: node patch-fast-graphics.js GraphicsPreset.java");

let source = fs.readFileSync(file, "utf8");
function replaceOnce(before, after) {
  const first = source.indexOf(before);
  if (first < 0 || source.indexOf(before, first + before.length) >= 0) {
    throw new Error(`Expected exactly one graphics preset marker: ${before}`);
  }
  source = source.slice(0, first) + after + source.slice(first + before.length);
}

replaceOnce("int viewDistance = eaglerWeb ? 4 : 8;", "int viewDistance = eaglerWeb ? 2 : 8;");
replaceOnce("set(screen, minecraft.options.simulationDistance(), eaglerWeb ? 4 : 6);",
  "set(screen, minecraft.options.simulationDistance(), eaglerWeb ? 2 : 6);");
replaceOnce("set(screen, minecraft.options.cloudStatus(), CloudStatus.FAST);",
  "set(screen, minecraft.options.cloudStatus(), eaglerWeb ? CloudStatus.OFF : CloudStatus.FAST);");
replaceOnce("set(screen, minecraft.options.mipmapLevels(), 2);",
  "set(screen, minecraft.options.mipmapLevels(), eaglerWeb ? 1 : 2);");

fs.writeFileSync(file, source);
console.log("Applied lightweight web FAST graphics defaults");
