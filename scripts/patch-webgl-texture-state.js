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
// Keep bindings only within one pass. Uploads and texture construction also
// change the active unit's binding, even when the pipeline hasn't changed.
const sibling = name => require("node:path").join(require("node:path").dirname(encoderFile), name + ".java");
const pass = sibling("WebGL2RenderPass");
const device = sibling("WebGL2Device");
for (const file of [encoderFile, pass, device]) {
  fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n"));
}
replaceOnce(textureFile, "void setMipRange(", `boolean hasMipRange(int base, int max) {
        return this.boundBaseMipLevel == base && this.boundMaxMipLevel == max;
    }

    void setMipRange(`);
replaceOnce(encoderFile, "private int lastDrawBufferCount = -1;", `private int lastDrawBufferCount = -1;
    private final WebGL2RenderPass.TextureViewAndSampler[] boundUnits = new WebGL2RenderPass.TextureViewAndSampler[32];
    private int usedUnits;

    void invalidateTextureBindings() {
        for (int i = 0; i < usedUnits; ++i) boundUnits[i] = null;
        usedUnits = 0;
    }`);
replaceOnce(device, "this.gl.bindTexture(target, id);", `if (this.encoder != null) this.encoder.invalidateTextureBindings();
        this.gl.bindTexture(target, id);`);
for (const marker of ["this.gl.bindFramebuffer(target, fbo);", "this.gl.activeTexture(WebGL2Const.GL_TEXTURE0);",
  "target = WebGL2Const.CUBEMAP_TARGETS[depthOrLayer % 6];", "target = WebGL2Const.CUBEMAP_TARGETS[arrayLayer % 6];"]) {
  if (marker.startsWith("target")) {
    const before = "if (tex.cubemap) {\n\t\t\t" + marker;
    replaceOnce(encoderFile, before, "this.invalidateTextureBindings();\n\t\t" + before);
  } else replaceOnce(encoderFile, marker, "this.invalidateTextureBindings();\n\t\t" + marker);
}
const lines = fs.readFileSync(encoderFile, "utf8");
const block = lines.match(/this\.gl\.activeTexture\(33984[^]*?texture\.setMipRange\([^;]+;/);
if (!block) throw Error("Missing sampler setup");
replaceOnce(encoderFile, block[0], `int unit = sampler.samplerIndex();
                        WebGL2Texture texture = vs.view().texture();
                        int base = vs.view().baseMipLevel();
                        int max = base + vs.view().mipLevels() - 1;
                        WebGL2RenderPass.TextureViewAndSampler old = unit < boundUnits.length ? boundUnits[unit] : null;
                        if (old == null || old.view().texture() != texture || !texture.hasMipRange(base, max)) {
                            this.gl.activeTexture(WebGL2Const.GL_TEXTURE0 + unit);
                            int target = texture.cubemap ? WebGL2Const.GL_TEXTURE_CUBE_MAP : WebGL2Const.GL_TEXTURE_2D;
                            this.gl.bindTexture(target, texture.id);
                            texture.setMipRange(target, base, max);
                        }
                        if (old == null || old.sampler() != vs.sampler()) {
                            this.gl.bindSampler(unit, vs.sampler().getId());
                        }
                        if (unit < boundUnits.length) {
                            boundUnits[unit] = vs;
                            usedUnits = Math.max(usedUnits, unit + 1);
                        }`);
replaceOnce(pass, "if (sampler == null) {", `TextureViewAndSampler previous = this.samplers.get(name);
        if (previous != null && previous.view() == textureView && previous.sampler() == sampler) return;
        if (sampler == null) {`);
// One uniform callback per batch.
const callback = lines.match(/uploader\.accept\(uniformArgument, (\(name, buffer\) -> \{[^]*?\n\s*\})\);/);
if (!callback) throw Error("Missing draw uploader");
replaceOnce(encoderFile, callback[0], "uploader.accept(uniformArgument, upload);");
const loop = "for (com.mojang.blaze3d.systems.RenderPass.Draw<T> draw : draws) {";
replaceOnce(encoderFile, loop, `com.mojang.blaze3d.systems.RenderPass.UniformUploader upload = ${callback[1]};
        ${loop}`);
