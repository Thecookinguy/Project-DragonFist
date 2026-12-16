#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const [textureFile, encoderFile] = process.argv.slice(2);
if (!textureFile || !encoderFile) {
  throw new Error("Usage: node patch-webgl-texture-state.js WebGL2Texture.java WebGL2CommandEncoder.java");
}

function replaceOnce(file, before, after) {
  const source = fs.readFileSync(file, "utf8");
  const start = source.indexOf(before);
  if (start < 0 || source.indexOf(before, start + before.length) >= 0) {
    throw new Error(`Expected one texture state marker in ${file}`);
  }
  fs.writeFileSync(file, source.slice(0, start) + after + source.slice(start + before.length));
}

replaceOnce(textureFile,
  "private int views;",
  `private int views;
\tprivate int boundBaseMipLevel = 0;
\tprivate int boundMaxMipLevel;

\tvoid setMipRange(final int target, final int baseLevel, final int maxLevel) {
\t\tif (this.boundBaseMipLevel != baseLevel) {
\t\t\tthis.gl.texParameteri(target, WebGL2Const.GL_TEXTURE_BASE_LEVEL, baseLevel);
\t\t\tthis.boundBaseMipLevel = baseLevel;
\t\t}
\t\tif (this.boundMaxMipLevel != maxLevel) {
\t\t\tthis.gl.texParameteri(target, WebGL2Const.GL_TEXTURE_MAX_LEVEL, maxLevel);
\t\t\tthis.boundMaxMipLevel = maxLevel;
\t\t}
\t}`);
replaceOnce(textureFile,
  "this.cubemap = (usage & 16) != 0;",
  "this.cubemap = (usage & 16) != 0;\n\t\tthis.boundMaxMipLevel = mipLevels - 1;");
const encoder = fs.readFileSync(encoderFile, "utf8");
const marker = /this\.gl\.texParameteri\(target, WebGL2Const\.GL_TEXTURE_BASE_LEVEL, vs\.view\(\)\.baseMipLevel\(\)\);\s*this\.gl\.texParameteri\(target, WebGL2Const\.GL_TEXTURE_MAX_LEVEL, vs\.view\(\)\.baseMipLevel\(\) \+ vs\.view\(\)\.mipLevels\(\) - 1\);/g;
const matches = [...encoder.matchAll(marker)];
if (matches.length !== 1) throw new Error(`Expected one texture state marker in ${encoderFile}`);
fs.writeFileSync(encoderFile, encoder.replace(marker,
  "texture.setMipRange(target, vs.view().baseMipLevel(), vs.view().baseMipLevel() + vs.view().mipLevels() - 1);"));

console.log("Cached WebGL2 texture mip range updates per texture object");
