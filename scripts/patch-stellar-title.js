#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const file = process.argv[2];
if (!file) throw new Error("Usage: node patch-stellar-title.js TitleScreen.java");
let source = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
function replaceOnce(before, after) {
  const at = source.indexOf(before);
  if (at < 0 || source.indexOf(before, at + before.length) >= 0) {
    throw new Error(`Expected one title screen marker: ${before}`);
  }
  source = source.slice(0, at) + after + source.slice(at + before.length);
}

replaceOnce(`      this.extractPanorama(graphics, a);
      super.extractRenderState(graphics, mouseX, mouseY, a);
      this.logoRenderer.extractRenderState(graphics, this.width, this.logoRenderer.keepLogoThroughFade() ? 1.0F : widgetFade);`,
`      boolean stellarWeb = net.lax1dude.eaglercraft.v1_8.minecraft.EaglerHosted.isActive();
      if (stellarWeb) {
         // A static surface avoids rendering the rotating panorama behind the menu.
         graphics.fillGradient(0, 0, this.width, this.height, 0xFF111426, 0xFF2B1B42);
         graphics.fill(0, 0, 4, this.height, 0xFFB58BFF);
         graphics.fill(18, 18, 86, 20, 0xFFB58BFF);
         graphics.fill(this.width - 86, this.height - 20, this.width - 18, this.height - 18, 0xFFB58BFF);
      } else {
         this.extractPanorama(graphics, a);
      }
      super.extractRenderState(graphics, mouseX, mouseY, a);
      if (stellarWeb) {
         String brand = "STELLAR BLOOM";
         graphics.pose().pushMatrix();
         graphics.pose().translate(this.width / 2.0F, this.height / 4.0F - 21.0F);
         graphics.pose().scale(2.0F, 2.0F);
         graphics.text(this.font, brand, -this.font.width(brand) / 2, 0, ARGB.white(widgetFade));
         graphics.pose().popMatrix();
         String tagline = "26.2  /  PLAY BEYOND YOUR HARDWARE";
         graphics.text(this.font, tagline, (this.width - this.font.width(tagline)) / 2,
            this.height / 4 + 5, 0xFFCEBDEB);
      } else {
         this.logoRenderer.extractRenderState(graphics, this.width, this.logoRenderer.keepLogoThroughFade() ? 1.0F : widgetFade);
      }`);
replaceOnce(`         // Eagler branding (kept minimal per Matej)
         graphics.text(this.font, Component.translatableWithFallback("eagler.menu.brand", "Eaglercraft %s",
                  net.lax1dude.eaglercraft.v1_8.EaglercraftVersion.projectForkVersion),
            2, this.height - 20, ARGB.white(widgetFade));
         graphics.text(this.font, Component.translatableWithFallback("eagler.menu.rewrittenBy", "Rewritten by %s",
                  net.lax1dude.eaglercraft.v1_8.EaglercraftVersion.projectForkVendor),
            2, this.height - 10, ARGB.white(widgetFade));`,
`         graphics.text(this.font, "STELLAR BLOOM 26.2", 12, this.height - 20, 0xFFCEBDEB);
         graphics.text(this.font, "Light enough to launch. Ready to play.", 12, this.height - 10, 0xFFCEBDEB);`);

fs.writeFileSync(file, source);
console.log("Applied static Stellar Bloom title screen");
