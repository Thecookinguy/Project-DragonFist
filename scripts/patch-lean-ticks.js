"use strict";
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(process.argv[2], "game/src/main/java/net");
function edit(file, changes) {
  const name = path.join(root, file + ".java");
  let src = fs.readFileSync(name, "utf8").replace(/\r\n/g, "\n");
  for (const [before, after] of changes) {
    if (src.split(before).length !== 2) throw Error(file + ": " + before);
    src = src.replace(before, () => after);
  }
  fs.writeFileSync(name, src);
}
// Size the first allocation to the queue, preserving automatic growth and
// the original byte/frame ceilings, packet ordering and disconnect handling.
edit("lax1dude/eaglercraft/v1_8/socket/WebSocketPacketBridge", [
  ["Math.max(64 * 1024, framedLength)", "Math.max(queuedAtStart > 64 ? 65536 : queuedAtStart > 8 ? 8192 : 1024, framedLength)"]
]);
edit("minecraft/client/multiplayer/ClientLevel", [
  ["for (int i = 0; i < 334; i++) {", `// Thin only client-side ambient display ticks. Preserve creative marker discovery.
      int samples = markerParticleTarget == null && this.minecraft.options.particles().get() == ParticleStatus.MINIMAL ? 84 : 334;
      for (int i = 0; i < samples; i++) {`],
  ["state.getBlock().animateTick(state, this, pos, animateRandom);\n      FluidState fluidState = this.getFluidState(pos);",
   `if (state.isAir() && ambientAttempts == 0) return;
      state.getBlock().animateTick(state, this, pos, animateRandom);
      FluidState fluidState = state.getFluidState();`]
]);
// Each sprite owns a distinct atlas rectangle. Keep the two shader types
// together and select changed frames just once for all mip levels.
edit("minecraft/client/renderer/texture/SpriteContents", [
  ["public boolean needsToDraw() {", "boolean interpolates() { return this.animationInfo.interpolateFrames; }\n\n      public boolean needsToDraw() {"]
]);
edit("minecraft/client/renderer/texture/TextureAtlas", [
  ["this.animatedTexturesStates = animationStates.build();", `List<SpriteContents.AnimationState> ordered = new ArrayList<>(animationStates.build());
         ordered.sort(java.util.Comparator.comparingInt(a -> a.interpolates() ? 1 : 0));
         this.animatedTexturesStates = ordered;`],
  ["private void uploadAnimationFrames() {\n      if (this.animatedTexturesStates.stream().anyMatch(SpriteContents.AnimationState::needsToDraw)) {",
   `private final ArrayList<SpriteContents.AnimationState> dragonDirty = new ArrayList<>();

   private void uploadAnimationFrames() {
      this.dragonDirty.clear();
      for (int i = 0; i < this.animatedTexturesStates.size(); ++i) {
         SpriteContents.AnimationState state = this.animatedTexturesStates.get(i);
         if (state.needsToDraw()) this.dragonDirty.add(state);
      }
      if (!this.dragonDirty.isEmpty()) {`],
  [`for (SpriteContents.AnimationState animationState : this.animatedTexturesStates) {
                  if (animationState.needsToDraw()) {
                     animationState.drawToAtlas(renderPass, animationState.getDrawUbo(level));
                  }
               }`, `for (int i = 0; i < this.dragonDirty.size(); ++i) {
                  SpriteContents.AnimationState animationState = this.dragonDirty.get(i);
                  animationState.drawToAtlas(renderPass, animationState.getDrawUbo(level));
               }`],
  ["this.animatedTexturesStates.forEach(SpriteContents.AnimationState::close);", "this.dragonDirty.clear();\n      this.animatedTexturesStates.forEach(SpriteContents.AnimationState::close);"]
]);
