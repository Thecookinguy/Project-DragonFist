#!/usr/bin/env node
"use strict";
const fs = require("node:fs");
const [titlePath, multiPath, listPath, buttonPath] = process.argv.slice(2);
if (!buttonPath) throw new Error("Usage: patch-stellar-menus.js TitleScreen.java JoinMultiplayerScreen.java ServerSelectionList.java AbstractButton.java");
function patch(path, changes) {
  let s = fs.readFileSync(path, "utf8").replace(/\r\n/g, "\n");
  for (const [before, after] of changes) {
    const i = s.indexOf(before);
    if (i < 0) throw new Error("Missing marker in " + path + ": " + before.slice(0, 90));
    s = s.slice(0, i) + after + s.slice(i + before.length);
  }
  fs.writeFileSync(path, s);
}
const hosted = "net.lax1dude.eaglercraft.v1_8.minecraft.EaglerHosted.isActive()";
patch(titlePath, [
  ["   private static final Component TITLE = Component.translatable(\"narrator.screen.title\");", "   private static final Component TITLE = Component.translatable(\"narrator.screen.title\");\n   public static final net.minecraft.resources.Identifier STELLAR_MARK = net.minecraft.resources.Identifier.withDefaultNamespace(\"textures/gui/title/stellar_mark.png\");\n   private static final net.minecraft.resources.Identifier STELLAR_LANDSCAPE = net.minecraft.resources.Identifier.withDefaultNamespace(\"textures/gui/title/stellar_landscape.png\");"],
  ["      int topPos = this.height / 4 + 48;", `      boolean stellarHosted = ${hosted};
      int stellarLeft = Math.max(24, this.width / 16);
      int stellarButtonWidth = Math.min(200, Math.max(110, this.width / 2 - stellarLeft - 24));
      int topPos = stellarHosted ? Math.max(115, this.height / 2 - 4) : this.height / 4 + 48;`],
  ["         profile.setPosition(this.getHorizontalPosition(++currentButton, numberOfButtons, 20), topPos);", "         profile.setPosition(stellarHosted ? stellarLeft + (++currentButton - 1) * 24 : this.getHorizontalPosition(++currentButton, numberOfButtons, 20), topPos);"],
  ["      language.setPosition(this.getHorizontalPosition(++currentButton, numberOfButtons, 20), topPos);", "      language.setPosition(stellarHosted ? stellarLeft + (++currentButton - 1) * 24 : this.getHorizontalPosition(++currentButton, numberOfButtons, 20), topPos);"],
  ["      accessibility.setPosition(this.getHorizontalPosition(++currentButton, numberOfButtons, 20), topPos);", "      accessibility.setPosition(stellarHosted ? stellarLeft + (++currentButton - 1) * 24 : this.getHorizontalPosition(++currentButton, numberOfButtons, 20), topPos);"],
  ["      int var10002 = this.width / 2 - 100;", "      int var10002 = stellarHosted ? stellarLeft : this.width / 2 - 100;"],
  ["      this.addRenderableWidget(var10001.bounds(var10002, topPos, 98, 20).build());", "      this.addRenderableWidget(var10001.bounds(var10002, topPos, stellarHosted ? (stellarButtonWidth - 4) / 2 : 98, 20).build());"],
  ["         }).bounds(this.width / 2 + 2, topPos, 98, 20).build()", "         }).bounds(stellarHosted ? stellarLeft + (stellarButtonWidth + 4) / 2 : this.width / 2 + 2, topPos, stellarHosted ? (stellarButtonWidth - 4) / 2 : 98, 20).build()"],
  ["      this.addRenderableWidget(\n         new PlainTextButton(", "      this.addRenderableWidget(\n         new PlainTextButton("],
  ["            .bounds(this.width / 2 - 100, topPos, 200, 20)", "            .bounds(" + hosted + " ? Math.max(24, this.width / 16) : this.width / 2 - 100, topPos, " + hosted + " ? Math.min(200, Math.max(110, this.width / 2 - Math.max(24, this.width / 16) - 24)) : 200, 20)"],
  ["}).bounds(this.width / 2 - 100, var7 = topPos + spacing, 200, 20)", "}).bounds(" + hosted + " ? Math.max(24, this.width / 16) : this.width / 2 - 100, var7 = topPos + spacing, " + hosted + " ? Math.min(200, Math.max(110, this.width / 2 - Math.max(24, this.width / 16) - 24)) : 200, 20)"],
  [`         graphics.fillGradient(0, 0, this.width, this.height, 0xFF111426, 0xFF2B1B42);
         graphics.fill(0, 0, 4, this.height, 0xFFB58BFF);
         graphics.fill(18, 18, 86, 20, 0xFFB58BFF);
         graphics.fill(this.width - 86, this.height - 20, this.width - 18, this.height - 18, 0xFFB58BFF);`,
  `         graphics.blit(net.minecraft.client.renderer.RenderPipelines.GUI_TEXTURED, STELLAR_LANDSCAPE,
            0, 0, 0.0F, 0.0F, this.width, this.height, 1536, 1024, 1536, 1024);
         graphics.fill(0, 0, this.width / 2, this.height, 0xEB11171C);
         graphics.fill(this.width / 2, 0, this.width / 2 + 1, this.height, 0xFF303941);`],
  [`         String brand = "STELLAR BLOOM";
         graphics.pose().pushMatrix();
         graphics.pose().translate(this.width / 2.0F, this.height / 4.0F - 21.0F);
         graphics.pose().scale(2.0F, 2.0F);
         graphics.text(this.font, brand, -this.font.width(brand) / 2, 0, ARGB.white(widgetFade));
         graphics.pose().popMatrix();
         String tagline = "26.2  /  PLAY BEYOND YOUR HARDWARE";
         graphics.text(this.font, tagline, (this.width - this.font.width(tagline)) / 2,
            this.height / 4 + 5, 0xFFCEBDEB);`,
  `         int left = Math.max(24, this.width / 16);
         int markY = Math.max(12, this.height / 8 - 12);
         graphics.blit(net.minecraft.client.renderer.RenderPipelines.GUI_TEXTURED, net.minecraft.client.gui.screens.TitleScreen.STELLAR_MARK, left - 2, markY - 4, 0.0F, 0.0F, 36, 36, 128, 128, 128, 128);
         graphics.pose().pushMatrix();
         graphics.pose().translate(left, markY + 36);
         graphics.pose().scale(1.65F, 1.65F);
         graphics.text(this.font, "STELLAR BLOOM", 0, 0, ARGB.white(widgetFade));
         graphics.pose().popMatrix();
         graphics.text(this.font, "26.2", left, markY + 57, 0xFFBBB7C7);
         graphics.text(this.font, "Play", left, Math.max(99, this.height / 2 - 22), 0xFFF4F2F8);`],
  [`      if (this.splash != null && !this.minecraft.options.hideSplashTexts().get()) {`, `      if (!stellarWeb && this.splash != null && !this.minecraft.options.hideSplashTexts().get()) {`],
  [`      if (${hosted}) {
         graphics.text(this.font, "STELLAR BLOOM 26.2", 12, this.height - 20, 0xFFCEBDEB);
         graphics.text(this.font, "Light enough to launch. Ready to play.", 12, this.height - 10, 0xFFCEBDEB);
      } else {`, `      if (!stellarWeb) {`]
]);
patch(multiPath, [
  ["private final HeaderAndFooterLayout layout = new HeaderAndFooterLayout(this, 33, 60);", "private final HeaderAndFooterLayout layout = new HeaderAndFooterLayout(this, 46, 68);"],
  ["this.layout.getHeaderHeight(), 36));", "this.layout.getHeaderHeight(), 48));"],
  ["      this.layout.arrangeElements();", `      this.layout.arrangeElements();
      if (${hosted}) {
         for (var child : this.children()) {
            if (child instanceof RelaySettingsLink link) link.setPosition(this.width - 170, 29);
            if (child instanceof IsolatedAppLink app) app.setPosition(this.width - 89, 29);
         }
      }`],
  ["   @Override\n   public void onClose() {", `   @Override
   public void extractBackground(final net.minecraft.client.gui.GuiGraphicsExtractor graphics, final int mouseX, final int mouseY, final float a) {
      if (${hosted}) {
         graphics.fill(0, 0, this.width, this.height, 0xFF11171C);
         graphics.fill(0, 44, this.width, 45, 0xFF303941);
         graphics.fill(0, this.height - 68, this.width, this.height - 67, 0xFF303941);
         graphics.blit(net.minecraft.client.renderer.RenderPipelines.GUI_TEXTURED, net.minecraft.client.gui.screens.TitleScreen.STELLAR_MARK, 7, 7, 0.0F, 0.0F, 32, 32, 128, 128, 128, 128);
         if (this.width >= 500) graphics.text(this.font, "STELLAR BLOOM", 44, 18, 0xFFD5DBFF);
      } else {
         super.extractBackground(graphics, mouseX, mouseY, a);
      }
   }

   @Override
   public void onClose() {`]
]);
patch(listPath, [
  ["      entriesToAdd.add(this.lanHeader);", "      if (net.lax1dude.eaglercraft.v1_8.EagRuntime.getPlatformType() == net.lax1dude.eaglercraft.v1_8.internal.EnumPlatformType.DESKTOP) entriesToAdd.add(this.lanHeader);"],
  ["      return 305;", "      return " + hosted + " ? Math.min(this.width - 48, 720) : 305;"],
  ["         graphics.text(this.minecraft.font, this.serverData.name, this.getContentX() + 32 + 3, this.getContentY() + 1, -1);", `         if (${hosted}) {
            int rowColor = ServerSelectionList.this.getSelected() == this ? 0xFF302E50 : hovered ? 0xFF25303B : 0xFF1A2229;
            graphics.fill(this.getContentX(), this.getContentY() + 2, this.getContentX() + this.getContentWidth(), this.getContentY() + 42, rowColor);
            if (ServerSelectionList.this.getSelected() == this) graphics.fill(this.getContentX(), this.getContentY() + 2, this.getContentX() + 2, this.getContentY() + 42, 0xFFB58BFF);
            graphics.text(this.minecraft.font, this.serverData.name, this.getContentX() + 42, this.getContentY() + 8, -1);
         } else {
            graphics.text(this.minecraft.font, this.serverData.name, this.getContentX() + 35, this.getContentY() + 1, -1);
         }`],
  [`         List<FormattedCharSequence> lines = this.minecraft.font.split(this.serverData.motd, this.getContentWidth() - 32 - 2);

         for (int i = 0; i < Math.min(lines.size(), 2); i++) {
            graphics.text(this.minecraft.font, lines.get(i), this.getContentX() + 32 + 3, this.getContentY() + 12 + 9 * i, -8355712);
         }`, `         if (${hosted}) {
            String address = this.minecraft.font.plainSubstrByWidth(this.serverData.ip, Math.max(40, this.getContentWidth() - 140));
            graphics.text(this.minecraft.font, address, this.getContentX() + 42, this.getContentY() + 25, 0xFFB6B0BF);
         } else {
            List<FormattedCharSequence> lines = this.minecraft.font.split(this.serverData.motd, this.getContentWidth() - 32 - 2);
            for (int i = 0; i < Math.min(lines.size(), 2); i++) {
               graphics.text(this.minecraft.font, lines.get(i), this.getContentX() + 35, this.getContentY() + 12 + 9 * i, -8355712);
            }
         }`],
  ["         this.extractIcon(graphics, this.getContentX(), this.getContentY(), this.icon.textureLocation());", "         this.extractIcon(graphics, this.getContentX() + 4, this.getContentY() + 6, this.icon.textureLocation());"]
]);
patch(buttonPath, [
  ["      graphics.blitSprite(", `      if (${hosted} && this.getWidth() >= 12 && this.getHeight() >= 12) {
         boolean focused = this.overrideRenderHighlightedSprite != null
            ? this.overrideRenderHighlightedSprite.get() : this.isHoveredOrFocused();
         boolean primary = this.getMessage().getContents() instanceof net.minecraft.network.chat.contents.TranslatableContents label
            && ("menu.multiplayer".equals(label.getKey()) || "selectServer.select".equals(label.getKey()));
         int edge = !this.active ? 0xFF303941 : focused ? 0xFFD5DBFF : primary ? 0xFF9986FF : 0xFF46535F;
         int face = !this.active ? 0xFF192026 : primary ? (focused ? 0xFF7259ED : 0xFF5842CE)
            : focused ? 0xFF344354 : 0xFF222D37;
         int x = this.getX(), y = this.getY(), r = x + this.getWidth(), b = y + this.getHeight();
         int opacity = ARGB.white(this.alpha) & 0xFF000000;
         edge = opacity | (edge & 0xFFFFFF);
         face = opacity | (face & 0xFFFFFF);
         graphics.fill(x + 2, y, r - 2, y + 1, edge);
         graphics.fill(x + 2, b - 1, r - 2, b, edge);
         graphics.fill(x, y + 2, x + 1, b - 2, edge);
         graphics.fill(r - 1, y + 2, r, b - 2, edge);
         graphics.fill(x + 1, y + 1, r - 1, b - 1, face);
         return;
      }
      graphics.blitSprite(`]
]);
console.log("Applied Stellar Bloom menus and shared button theme");

// Keep the icon, hover artwork and hit tests in the same coordinate system.
const rows = fs.readFileSync(listPath, "utf8");
const statusStart = rows.indexOf("int statusIconX =");
const hoverStart = rows.indexOf("if (hovered) {", statusStart);
const hitEnd = rows.indexOf("return super.mouseClicked(event, doubleClick);", hoverStart);
if (statusStart < 0 || hoverStart < 0 || hitEnd < 0) throw Error("Missing online server controls");
const controls = rows.slice(hoverStart, hitEnd);
const status = rows.slice(statusStart, hoverStart);
patch(listPath, [
  [status, status.replaceAll("this.getContentY()", "(this.getContentY() + 8)")],
  [controls, controls.replaceAll("this.getContentX()", "(this.getContentX() + 4)")
    .replaceAll("this.getContentY()", "(this.getContentY() + 6)")]
]);
