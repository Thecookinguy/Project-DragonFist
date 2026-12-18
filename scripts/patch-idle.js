"use strict";
// Run after patch-terrain and patch-webgl-texture-state on the pinned workspace.
const fs = require("node:fs");
const root = process.argv[2];
const renderer = root + "/game/src/main/java/net/minecraft/client/renderer/";
const gl = root + "/platform-teavm/src/main/java/net/lax1dude/eaglercraft/v1_8/internal/webgl2/";
function edit(name, changes) {
  let src = fs.readFileSync(name + ".java","utf8").replaceAll("\r\n","\n");
  for (const [from,to] of changes) {
    const found = typeof from === "string" ? from : src.match(from)?.[0];
    if (!found || src.split(found).length !== 2) throw Error(name + " marker: " + from);
    src = src.replace(found, () => to);
  }
  fs.writeFileSync(name + ".java",src);
}

// All sections are written synchronously with the same view. Take one private
// matrix snapshot for the entire batch, including draws kept for the next pass.
edit(renderer+"LevelRenderer", [
  ["int largestIndexCount = 0;", `int largestIndexCount = 0;
      final Matrix4f sectionView = new Matrix4f(modelViewMatrix);
      final ChunkSectionLayer[] layers = ChunkSectionLayer.values();
      final long frameTime = Util.getMillis();`],
  ["for (ChunkSectionLayer layer : ChunkSectionLayer.values()) {\n         drawGroups.put", "for (ChunkSectionLayer layer : layers) {\n         drawGroups.put"],
  ["long now = Util.getMillis();\n               int uboIndex", "long now = frameTime;\n               int uboIndex"],
  ["for (ChunkSectionLayer layer : ChunkSectionLayer.values()) {\n                  SectionMesh.SectionDraw draw = sectionMesh.getSectionDraw(layer);",
   `for (ChunkSectionLayer layer : layers) {
                  SectionMesh.SectionDraw draw = sectionMesh.getSectionDraw(layer);
                  if (draw == null) continue;`],
  ["new Matrix4f(modelViewMatrix),", "sectionView,"]
]);

// Remember the first terrain upload separately for each ring buffer. Never
// alias a different frame's writable region or skip the normal fence check.
edit(renderer+"DynamicUniformStorage", [
  ["private int nextBlock;", `private int nextBlock;
   private record Batch(Object[] values, GpuBufferSlice[] slices) {}
   private final java.util.IdentityHashMap<com.mojang.blaze3d.buffers.GpuBuffer, Batch> terrain = new java.util.IdentityHashMap<>();`],
  ["this.oldBuffers.add(this.ringBuffer);", "this.terrain.clear();\n      this.oldBuffers.add(this.ringBuffer);"],
  ["int offset = this.nextBlock * this.blockSize;", `if (this.nextBlock == 0 && !this.terrain.isEmpty()) this.terrain.remove(this.ringBuffer.currentBuffer());
      int offset = this.nextBlock * this.blockSize;`],
  ["GpuBufferSlice[] result = new GpuBufferSlice[uniforms.length];", `var buffer = this.ringBuffer.currentBuffer();
      boolean remember = firstOffset == 0 && uniforms.length <= 1024 &&
         uniforms[0] instanceof DynamicUniforms.ChunkSectionInfo;
      if (firstOffset == 0 && !this.terrain.isEmpty()) {
         Batch prior = this.terrain.get(buffer);
         if (remember && prior != null && java.util.Arrays.equals(prior.values(), uniforms)) {
            this.nextBlock += uniforms.length;
            this.lastUniform = uniforms[uniforms.length - 1];
            return prior.slices();
         }
         this.terrain.remove(buffer);
      }
      GpuBufferSlice[] result = new GpuBufferSlice[uniforms.length];`],
  ["this.ringBuffer.currentBuffer().slice(firstOffset, uniforms.length", "buffer.slice(firstOffset, uniforms.length"],
  ["this.ringBuffer.currentBuffer().slice(firstOffset + i", "buffer.slice(firstOffset + i"],
  ["this.nextBlock += uniforms.length;\n      this.lastUniform", `if (remember) this.terrain.put(buffer, new Batch(uniforms, result));
      this.nextBlock += uniforms.length;
      this.lastUniform`],
  ["public void close() {", "public void close() {\n      this.terrain.clear();"]
]);

// Cache only single-stream terrain draws. Index buffers are still selected
// every draw because unrelated index uploads can change a VAO's binding.
edit(gl+"WebGL2VertexArray", [
  ["Layout[] layout;", `Layout[] layout;
        WebGL2Buffer terrainVertex, terrainIndex;`],
  ["private void setupCombinedAttributes(", `private final Entry[] terrain = new Entry[128];
    private final int[] victim = new int[32];
    private final Map<VertexFormat[], Boolean> singleStream = new IdentityHashMap<>();

    @org.teavm.jso.JSBody(params = {"context", "array"}, script = "context.deleteVertexArray(array);")
    private static native void releaseArray(WebGL2RenderingContextExt context, WebGLVertexArrayObject array);

    void releaseTerrain(WebGL2Buffer buffer) {
        for (int i = 0; i < terrain.length; ++i) {
            Entry e = terrain[i];
            if (e != null && (buffer == null || e.terrainVertex == buffer || e.terrainIndex == buffer)) {
                releaseArray(this.gl, e.id);
                terrain[i] = null;
            }
        }
    }

    Entry bindTerrain(VertexFormat[] formats, GpuBufferSlice[] slices, int base, Entry last,
                      WebGL2Buffer index) {
        if (!singleStream.computeIfAbsent(formats, key -> {
            if (key.length == 0 || key[0] == null) return false;
            for (int i = 1; i < key.length; i++) if (key[i] != null) return false;
            return true;
        }) || slices[0].offset() != 0L) {
            return bindVertexArray(formats, slices, base, last);
        }
        WebGL2Buffer vertex = (WebGL2Buffer)slices[0].buffer();
        // Four ways per bucket. Mix aligned offsets before selecting a bucket.
        int bucket = ((base * 0x9E3779B9) ^ vertex.hashCode()) >>> 27;
        int first = bucket * 4;
        int slot = -1;
        for (int i = first; i < first + 4; ++i) {
            Entry e = terrain[i];
            if (e == null) {
                slot = i;
            } else if (e.lastBaseVertex == base && e.lastVertexBindings == formats &&
                       e.terrainVertex == vertex && e.terrainIndex == index) {
                if (e != last) this.gl.bindVertexArray(e.id);
                return e;
            }
        }
        if (slot < 0) slot = first + (victim[bucket]++ & 3);
        Entry e = terrain[slot];
        boolean fresh = e == null || e.lastVertexBindings != formats;
        if (fresh) {
            if (e != null) releaseArray(this.gl, e.id);
            WebGLVertexArrayObject id = this.gl.createVertexArray();
            if (id == null) {
                terrain[slot] = null;
                return bindVertexArray(formats, slices, base, null);
            }
            terrain[slot] = e = new Entry(id);
        }
        this.gl.bindVertexArray(e.id);
        setupCombinedAttributes(e, formats, fresh, slices, base);
        e.lastBaseVertex = base;
        e.lastVertexBindings = formats;
        e.terrainVertex = vertex;
        e.terrainIndex = index;
        vertex.terrainOwner = this;
        index.terrainOwner = this;
        return e;
    }

    private void setupCombinedAttributes(`]
]);
edit(gl+"WebGL2Buffer", [
  ["private boolean closed;", "private boolean closed;\n    WebGL2VertexArray terrainOwner;"],
  ["this.gl.deleteBuffer(this.handle);", `if (this.terrainOwner != null) {
                this.terrainOwner.releaseTerrain(this);
                this.terrainOwner = null;
            }
            this.gl.deleteBuffer(this.handle);`]
]);
edit(gl+"WebGL2CommandEncoder", [
  [/if \(renderPass\.vertexBufferDirty\) \{[^]*?(?=\s*this\.drawFromBuffers\(renderPass, draw\.baseVertex)/,
   `if (draw.slot() == 0 && uniformArgument instanceof GpuBufferSlice[] && renderPass.indexBuffer != null) {
                this.lastVertexArray = this.device.vertexArrayCache().bindTerrain(
                    renderPass.pipeline.info().getVertexFormatBindings(), renderPass.vertexBuffers,
                    draw.baseVertex(), renderPass.vertexBufferDirty ? null : this.lastVertexArray,
                    (WebGL2Buffer) renderPass.indexBuffer);
            } else {
                this.lastVertexArray = this.device.vertexArrayCache().bindVertexArray(
                    renderPass.pipeline.info().getVertexFormatBindings(), renderPass.vertexBuffers,
                    draw.baseVertex(), renderPass.vertexBufferDirty ? null : this.lastVertexArray);
            }
            renderPass.vertexBufferDirty = false;`],
  ["public void close() {", "public void close() {\n        this.device.vertexArrayCache().releaseTerrain(null);"]
]);
console.log("Applied terrain VAO reuse and ring-local section uploads");
