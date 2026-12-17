#!/usr/bin/env node
"use strict";

const fs = require("node:fs");

const file = process.argv[2];
if (!file) {
  console.error("Usage: node scripts/brand-html.js INPUT_HTML");
  process.exit(2);
}

let html = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
function replaceOnce(before, after) {
  const first = html.indexOf(before);
  if (first < 0 || html.indexOf(before, first + before.length) >= 0) {
    throw new Error(`Expected exactly one branding marker: ${before.slice(0, 80)}`);
  }
  html = html.slice(0, first) + after + html.slice(first + before.length);
}

replaceOnce(
  "<title>Eaglercraft 26.2 u1</title>",
  '<title>Project Stellar Bloom · 26.2</title>\n\t<meta name="theme-color" content="#17102c" />\n\t<meta name="description" content="Project Stellar Bloom: a 26.2 browser client for Chromebooks." />'
);
replaceOnce("Eaglercraft could not continue.", "Project Stellar Bloom could not continue.");
replaceOnce('alt="EaglercraftX Wasm-GC"', 'alt="Project Stellar Bloom"');
replaceOnce("Loading Eaglercraft 26.2 runtime…", "Loading Project Stellar Bloom 26.2…");
replaceOnce("Eaglercraft requires landscape mode on phones.", "Project Stellar Bloom works best in landscape mode.");
replaceOnce(
  '<div id="mojang_stage"',
  '<div id="stellar-boot"><img width="52" height="52" alt="" src="data:image/png;base64,' + fs.readFileSync(require("node:path").join(__dirname, "../assets/stellar-mark.png")).toString("base64") + '"><div class="wordmark">STELLAR BLOOM</div><div class="boot-rule"></div></div>\n\t\t\t\t<div id="mojang_stage"'
);
const bootImage = /<img id="boot_image"[^>]*\/>/g;
if ((html.match(bootImage) || []).length !== 1) throw new Error("Expected one boot image");
html = html.replace(bootImage, "");
replaceOnce(
  'window.eaglercraftXOpts = {\n\t\t\tcontainer: "game_frame",',
  'window.eaglercraftXOpts = {\n\t\t\tservers: [\n\t\t\t\t{ name: "UnlimitedSMP (Relay)", addr: "Unlimitedsmp.dedyn.io" },\n\t\t\t\t{ name: "UnlimitedSMP (WSS)", addr: "wss://dol8uzq3t49zd.cloudfront.net/" }\n\t\t\t],\n\t\t\tcontainer: "game_frame",'
);

replaceOnce('</body>', `
<style>
  #loading_screen:not(.minecraft-stage) { background:#11171c !important;color:#f4efff; }
  #loading_screen:not(.minecraft-stage) #boot_status { color:#b9a8cf; }
  #loading_screen.minecraft-stage #stellar-boot { display:none; }
  #stellar-boot { text-align:center;font-family:system-ui,sans-serif; }
  #stellar-boot img { display:block;margin:0 auto 18px; }
  #stellar-boot .wordmark { font-size:clamp(25px,5vw,46px);font-weight:800;letter-spacing:.12em; }
  #stellar-boot .boot-rule { width:90px;height:2px;margin:26px auto 0;background:#b58bff; }
  #stellar-quality { position:fixed;right:6px;top:4px;z-index:2147483647;color:#fff;font:13px system-ui,sans-serif; }
  /* Embedded browsers sometimes never grant pointer lock. */
  body.stellar-ready #stellar-quality:not([open]):not(:hover):not(:focus-within) { opacity:0;transition:opacity .18s ease 5s; }
  #stellar-quality.playing { display:none; }
  #stellar-quality summary { cursor:pointer;list-style:none;padding:2px 8px;border-radius:8px;background:#151c22ed;border:1px solid #46535f; }
  #stellar-quality summary { width:fit-content;margin-left:auto;line-height:15px; }
  #stellar-quality button { display:block;margin-top:10px;padding:7px 10px;border-radius:6px;background:#222d37;border:1px solid #46535f;color:#d5dbff;cursor:pointer; }
  #stellar-quality small { display:block;margin-top:6px;color:#b5bfd1; }
  #stellar-quality :is(button,summary,select):is(:hover,:focus-visible) { border-color:#9986ff;background:#344354; }
  #stellar-quality summary::-webkit-details-marker { display:none; }
  #stellar-quality .panel { margin-top:5px;padding:10px;border-radius:8px;background:#151c22fa;border:1px solid #46535f;box-shadow:0 4px 20px #0009; }
  #stellar-quality select { display:block;margin-top:6px;min-width:150px;padding:5px;color:#fff;background:#222d37;border:1px solid #46535f;border-radius:5px; }
</style>
<details id="stellar-quality">
  <summary>Display</summary>
  <div class="panel"><label for="stellar-quality-select">Resolution</label>
    <select id="stellar-quality-select">
      <option value="auto">Auto</option>
      <option value="ultralite">Performance · 640×360</option>
      <option value="lite">Clear · 960×540</option>
      <option value="balanced">Balanced · 1280×720</option>
      <option value="fullresolution">Native resolution</option>
    </select>
    <small>Changing this reloads the game.</small>
    <small>Alt+H · Toggle minimal HUD in game</small>
    <button type="button" id="stellar-hide-overlay">Hide panel · Ctrl+Shift+H to restore</button>
  </div>
</details>
<script>
(function () {
  var key = "stellarQuality";
  var modes = ["ultralite", "lite", "balanced", "fullresolution"];
  var params = new URLSearchParams(location.search);
  var mode = modes.find(function (name) { return params.has(name); }) || "auto";
  try {
    if (mode === "auto") {
      var saved = localStorage.getItem(key);
      if (modes.indexOf(saved) >= 0) {
        params.set(saved, "1");
        location.replace(location.pathname + "?" + params.toString() + location.hash);
        return;
      }
    }
  } catch (e) {}
  var select = document.getElementById("stellar-quality-select");
  var overlay = document.getElementById("stellar-quality");
  function startAutoHide() {
    document.body.classList.add("stellar-ready");
  }
  document.addEventListener("pointerdown", startAutoHide, {capture:true, once:true});
  document.addEventListener("keydown", startAutoHide, {capture:true, once:true});
  function syncPointerLock() {
    var playing = !!(document.pointerLockElement || document.mozPointerLockElement);
    overlay.classList.toggle("playing", playing);
    if (playing) overlay.open = false;
  }
  document.addEventListener("pointerlockchange", syncPointerLock);
  document.addEventListener("mozpointerlockchange", syncPointerLock);
  syncPointerLock();
  function setOverlayHidden(hidden) {
    overlay.hidden = hidden;
    overlay.open = false;
    try { localStorage.setItem("stellarOverlayHidden", hidden ? "1" : "0"); } catch (e) {}
  }
  try { overlay.hidden = localStorage.getItem("stellarOverlayHidden") === "1"; } catch (e) {}
  document.getElementById("stellar-hide-overlay").addEventListener("click", function () {
    setOverlayHidden(true);
  });
  document.addEventListener("keydown", function (event) {
    if (event.ctrlKey && event.shiftKey && event.code === "KeyH" && !event.repeat) {
      event.preventDefault();
      setOverlayHidden(!overlay.hidden);
    }
  }, true);
  select.value = mode;
  select.addEventListener("change", function () {
    var next = select.value;
    try { localStorage.setItem(key, next); } catch (e) {}
    modes.forEach(function (name) { params.delete(name); });
    if (next !== "auto") params.set(next, "1");
    location.assign(location.pathname + (params.toString() ? "?" + params.toString() : "") + location.hash);
  });
})();
</script>
</body>`);

fs.writeFileSync(file, html);
console.log(`Branded ${file}`);
