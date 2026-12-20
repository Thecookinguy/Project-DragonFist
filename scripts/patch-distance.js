"use strict";
const fs = require("node:fs"), path = require("node:path");
const root = process.argv[2];
const game = "game/src/main/java/net/";
const client = game + "minecraft/client/";
const eag = "lax1dude/eaglercraft/v1_8/";
function edit(file, changes) {
  const filename = path.join(root, file + ".java");
  let src = fs.readFileSync(filename, "utf8").replace(/\r\n/g, "\n");
  for (const [pattern, replacement] of changes) {
    const from = typeof pattern === "string" ? pattern : src.match(pattern)?.[0];
    if (!from || src.split(from).length !== 2) throw Error(file + ": " + pattern);
    src = src.replace(from, () => replacement);
  }
  fs.writeFileSync(filename, src);
}
const hosted = "net.lax1dude.eaglercraft.v1_8.minecraft.EaglerHosted.dragonDistance";
edit(game + eag + "minecraft/EaglerHosted", [
  ["public class EaglerHosted {", "public class EaglerHosted {\n   public static int dragonDistance;"]
]);
const config = "net.lax1dude.eaglercraft.v1_8.minecraft.EaglerClientPerf.setEnabled(getPerfDebugFlag());";
edit("platform-teavm/src/main/java/net/" + eag + "internal/teavm/ClientMain", [
  [config, config + "\n            " + hosted + " = dragonDistance();"],
  ["private static native boolean getPerfDebugFlag();", `private static native boolean getPerfDebugFlag();

   @JSBody(params = {}, script = "var p=typeof window!=='undefined'&&window.__gameDisplay26?window.__gameDisplay26.profile:new URLSearchParams(location.search).get('profile');return p==='extreme'?8:p==='balanced'?6:p==='compact'?4:p==='lite'?2:0;")
   private static native int dragonDistance();`]
]);
// Apply only at startup, inside the existing preset guard. Manual edits work normally.
const boot = "this.options.applyGraphicsPreset(this.options.graphicsPreset().get());";
edit(client + "Minecraft", [[boot, boot + "\n      this.options.applyDragonDistance();"]]);
edit(client + "Options", [
  ["public void applyGraphicsPreset(final GraphicsPreset value) {", `void applyDragonDistance() {
      int distance = ${hosted};
      if (distance == 0) return;
      this.isApplyingGraphicsPreset = true;
      try {
         this.renderDistance.set(distance);
         this.simulationDistance.set(distance == 2 ? 2 : distance == 4 ? 3 : distance == 6 ? 4 : 6);
      } finally {
         this.isApplyingGraphicsPreset = false;
      }
   }

   public void applyGraphicsPreset(final GraphicsPreset value) {`]
]);
// Cache only immutable draw descriptors. Section visibility, matrices, atlas,
// buffer slices, offsets and draw order are still evaluated on every frame.
const signature = "public ChunkSectionsToRender prepareChunkRenders(final Matrix4fc modelViewMatrix) {";
edit(client + "renderer/LevelRenderer", [
  [signature, `private static final ChunkSectionLayer[] DRAGON_LAYERS = ChunkSectionLayer.values();
   private final ArrayList<RenderPass.Draw<GpuBufferSlice[]>> dragonDraws = new ArrayList<>();
   private static final int DRAGON_LIMIT = 2048;

   ${signature}
      int cursor = 0;
      final long frameTime = Util.getMillis();
      final Matrix4f viewSnapshot = new Matrix4f(modelViewMatrix);`],
  ["for (ChunkSectionLayer layer : ChunkSectionLayer.values()) {\n         drawGroups", "for (ChunkSectionLayer layer : DRAGON_LAYERS) {\n         drawGroups"],
  ["BlockPos renderOffset = section.getRenderOrigin();\n               long now = Util.getMillis();", `if (!sectionMesh.hasRenderableLayers()) continue;
               BlockPos renderOffset = section.getRenderOrigin();
               long now = frameTime;`],
  ["for (ChunkSectionLayer layer : ChunkSectionLayer.values()) {\n                  SectionMesh.SectionDraw draw = sectionMesh.getSectionDraw(layer);", `for (ChunkSectionLayer layer : DRAGON_LAYERS) {
                  SectionMesh.SectionDraw draw = sectionMesh.getSectionDraw(layer);
                  if (draw == null) continue;`],
  ["new Matrix4f(modelViewMatrix),", "viewSnapshot,"],
  [/draws\.add\(\s+new RenderPass\.Draw<>\([^]*?sectionUbos\[finalUboIndex\]\)\s+\)\s+\);/, `int slot = uboIndex * DRAGON_LAYERS.length + layer.ordinal();
                     while (cursor < slot && cursor < dragonDraws.size()) dragonDraws.set(cursor++, null);
                     RenderPass.Draw<GpuBufferSlice[]> cached = slot < dragonDraws.size() ? dragonDraws.get(slot) : null;
                     if (cached == null || cached.vertexBuffer() != vertexBuffer || cached.indexBuffer() != indexBuffer ||
                           cached.indexType() != indexType || cached.firstIndex() != firstIndex ||
                           cached.indexCount() != draw.indexCount() || cached.baseVertex() != baseVertex) {
                        cached = new RenderPass.Draw<>(0, vertexBuffer, indexBuffer, indexType, firstIndex,
                           draw.indexCount(), baseVertex,
                           (sectionUbos, uploader) -> uploader.upload("ChunkSection", sectionUbos[finalUboIndex]));
                        if (slot < DRAGON_LIMIT) {
                           while (dragonDraws.size() <= slot) dragonDraws.add(null);
                           dragonDraws.set(slot, cached);
                        }
                     }
                     cursor = Math.max(cursor, slot + 1);
                     draws.add(cached);`],
  ["GpuBufferSlice[] chunkSectionInfos = RenderSystem", `while (dragonDraws.size() > cursor) dragonDraws.remove(dragonDraws.size() - 1);
      GpuBufferSlice[] chunkSectionInfos = RenderSystem`],
  ...["resetLevelRenderData", "close"].map(name => ["public void " + name + "() {", "public void " + name + "() {\n      this.dragonDraws.clear();"])
]);
edit(client + "renderer/chunk/SectionRenderDispatcher", [
  ["if (previousFrameMs > 16.67 && resultBacklog < 8) {", `if (${hosted} >= 6 && previousFrameMs > 10.0 && resultBacklog < 8) {
            this.frameBudgetRemainingMs = previousFrameMs > 16.67 ? 1.25 : 2.0;
            this.frameSnapshotLimit = 1;
            this.frameInstallLimit = 2;
         } else if (previousFrameMs > 16.67 && resultBacklog < 8) {`]
]);
