"use strict";
const fs = require("node:fs");
const [hud, chat, staged] = process.argv.slice(2);
function edit(file, fn) {
  let s = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  function swap(from, to) {
    const pos = s.indexOf(from);
    if (pos < 0 || pos !== s.lastIndexOf(from)) throw Error(file + ": " + from.slice(0, 70));
    s = s.slice(0, pos) + to + s.slice(pos + from.length);
  }
  fn(s, swap);
  fs.writeFileSync(file, s);
}

edit(hud, (s, swap) => {
  // The server can update scores every tick. Keep layout data for that tick only.
  const start = s.indexOf("   private void displayScoreboardSidebar(");
  const rows = s.indexOf("      DisplayEntry[] entriesToDisplay", start);
  const end = s.indexOf("      int entriesCount =", rows);
  if (start < 0 || rows <= start || end <= rows) throw Error("Missing scoreboard layout");
  const layout = s.slice(rows, end).trimEnd();
  swap(s.slice(start, end), `   private record DisplayEntry(Component name, Component score, int scoreWidth) {}
   private record StellarSidebar(Objective objective, int tick, DisplayEntry[] rows, Component title, int titleWidth, int width) {}
   private @Nullable StellarSidebar stellarSidebar;

   private StellarSidebar measureSidebar(final Objective objective) {
      Scoreboard scoreboard = objective.getScoreboard();
      NumberFormat objectiveScoreFormat = objective.numberFormatOrDefault(StyledFormat.SIDEBAR_DEFAULT);
${layout}
      return new StellarSidebar(objective, this.tickCount, entriesToDisplay, objectiveDisplayName, objectiveDisplayNameWidth, width);
   }

   private void displayScoreboardSidebar(final GuiGraphicsExtractor graphics, final Objective objective) {
      StellarSidebar data = this.stellarSidebar;
      if (data == null || data.objective != objective || data.tick != this.tickCount) {
         this.stellarSidebar = data = this.measureSidebar(objective);
      }
      DisplayEntry[] entriesToDisplay = data.rows;
      Component objectiveDisplayName = data.title;
      int objectiveDisplayNameWidth = data.titleWidth;
      int width = data.width;
`);
  for (const name of ["onDisconnected", "clearCache"]) {
    let marker = "public void " + name + "() {";
    swap(marker, marker + "\n      this.stellarSidebar = null;");
  }
  swap("this.tickCount++;", "this.tickCount++;\n      this.stellarSidebar = null;");
});
edit(chat, (_, swap) => {
  swap("return getWidth(this.minecraft.options.chatWidth().get());",
    "return Math.min(getWidth(this.minecraft.options.chatWidth().get()), Math.max(40, this.minecraft.getWindow().getGuiScaledWidth() * 3 / 5 - 10));");
  swap("Mth.floor((screenHeight - 40) / scale)", "Mth.floor((screenHeight - (isForeground ? 40 : 80)) / scale)");
});

edit(staged, (s, swap) => {
  // Reuse the aligned extents already calculated by upload(). Avoid packing
  // contiguous single-slice draws into a second CPU buffer.
  swap("this.uploadDrawsDirectly(commandEncoder, draws, vertexGpuBuffer, indexGpuBuffer);",
       "this.uploadDrawsDirectly(commandEncoder, draws, vertexGpuBuffer, indexGpuBuffer, vertexBufferSize, indexBufferSize);");
  const start = s.indexOf("      final @Nullable GpuBuffer indexGpuBuffer", s.indexOf("private void uploadDrawsDirectly("));
  const end = s.indexOf("      if (indexBytes > 0)", start);
  if (start < 0 || end <= start) throw Error("Missing direct upload path");
  swap(s.slice(start, end), `      final @Nullable GpuBuffer indexGpuBuffer,
      final int vertexBytes, final int indexBytes
   ) {
      ByteBuffer scratch;
      Draw only = draws.size() == 1 ? draws.get(0) : null;
      if (only != null && only.vertexOffset == 0 && only.vertexBufferSlices.size() == 1
            && only.vertexBufferSlices.get(0).size() == vertexBytes) {
         scratch = only.vertexBufferSlices.get(0).byteBuffer();
      } else {
         scratch = this.directUploadScratch(vertexBytes);
         for (int i = 0; i < draws.size(); ++i) {
            Draw draw = draws.get(i);
            if (draw.isEmpty()) continue;
            scratch.position(draw.vertexOffset);
            for (int j = 0; j < draw.vertexBufferSlices.size(); ++j) {
               scratch.put(draw.vertexBufferSlices.get(j).byteBuffer());
            }
         }
         scratch.position(0);
         scratch.limit(vertexBytes);
      }
      commandEncoder.writeToBuffer(vertexGpuBuffer.slice(0L, vertexBytes), scratch);

`);
});
console.log("Applied tick-local sidebar layout, chat spacing and direct vertex uploads");
