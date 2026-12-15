#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error("Usage: node scripts/extract-sounds.js INPUT_HTML OUTPUT_EPK");
  process.exit(2);
}

const html = fs.readFileSync(input, "utf8");
const match = html.match(/<script\b(?=[^>]*\bid="eag-inline-sounds")(?=[^>]*\bdata-size="(\d+)")[^>]*>([\s\S]*?)<\/script>/);
if (!match) throw new Error("Original HTML has no inline sounds payload");
const bytes = Buffer.from(match[2].replace(/\s+/g, ""), "base64");
if (bytes.length !== Number(match[1])) throw new Error("Sound payload length mismatch");
if (bytes.subarray(0, 8).toString("ascii") !== "EAGPKG$$") {
  throw new Error("Sound payload is not an EPK file");
}
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, bytes);
console.log(`Extracted ${bytes.length} sound bytes to ${output}`);
