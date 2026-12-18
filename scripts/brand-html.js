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

const mark = fs.readFileSync(require("node:path").join(__dirname, "../assets/dragon-mark.png")).toString("base64");
html = html.replace(/(<link rel="icon" type="image\/png" href="data:image\/png;base64,)[^"]+/, "$1" + mark);
replaceOnce('worldsDB: "worlds"', 'worldsDB: "dragonfist-worlds"');
replaceOnce('resourcePacksDB: "resourcePacks"', 'resourcePacksDB: "dragonfist-packs"');
replaceOnce(
  "<title>Eaglercraft 26.2 u1</title>",
  '<title>Project DragonFist · 26.2</title>\n\t<meta name="theme-color" content="#171416" />\n\t<meta name="description" content="Project DragonFist: a 26.2 browser client for Chromebooks." />'
);
replaceOnce("Eaglercraft could not continue.", "Project DragonFist could not continue.");
replaceOnce('alt="EaglercraftX Wasm-GC"', 'alt="Project DragonFist"');
replaceOnce("Loading Eaglercraft 26.2 runtime…", "Loading Project DragonFist 26.2…");
replaceOnce("Eaglercraft requires landscape mode on phones.", "Project DragonFist works best in landscape mode.");
replaceOnce(
  '<div id="mojang_stage"',
  '<div id="stellar-boot"><img width="80" height="80" alt="" src="data:image/png;base64,' + mark + '"><div class="wordmark">DRAGONFIST</div><div class="boot-rule"></div></div>\n\t\t\t\t<div id="mojang_stage"'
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
  #loading_screen:not(.minecraft-stage) { background:#141216 !important;color:#fff0d9; }
  #loading_screen:not(.minecraft-stage) #boot_status { color:#edb791; }
  #loading_screen.minecraft-stage #stellar-boot { display:none; }
  #stellar-boot { text-align:center;font-family:system-ui,sans-serif; }
  #stellar-boot img { display:block;margin:0 auto 18px; }
  #stellar-boot .wordmark { font-size:clamp(25px,5vw,46px);font-weight:800;letter-spacing:.12em; }
  #stellar-boot .boot-rule { width:90px;height:2px;margin:26px auto 0;background:#ff863a; }
  #stellar-quality { position:fixed;right:6px;top:4px;z-index:2147483647;color:#fff;font:13px system-ui,sans-serif; }
  /* Embedded browsers sometimes never grant pointer lock. */
  body.stellar-ready #stellar-quality:not([open]):not(:hover):not(:focus-within) { opacity:0;transition:opacity .18s ease 5s; }
  #stellar-quality.playing { display:none; }
  #stellar-quality summary { cursor:pointer;list-style:none;padding:2px 8px;border-radius:8px;background:#1e1919ed;border:1px solid #584543; }
  #stellar-quality summary { width:fit-content;margin-left:auto;line-height:15px; }
  #stellar-quality button { display:block;margin-top:10px;padding:7px 10px;border-radius:6px;background:#302728;border:1px solid #584543;color:#ffe1b1;cursor:pointer; }
  #stellar-quality small { display:block;margin-top:6px;color:#d7c8c0; }
  #stellar-quality :is(button,summary,select):is(:hover,:focus-visible) { border-color:#ff9654;background:#53352b; }
  #stellar-quality summary::-webkit-details-marker { display:none; }
  #stellar-quality .panel { margin-top:5px;padding:12px;border-radius:8px;background:#1e1919fa;border:1px solid #584543;box-shadow:0 4px 20px #0009;max-height:calc(100dvh - 68px);overflow:auto; }
  #stellar-quality label {display:block;color:#ffd1a0;font-weight:600;}
  #stellar-quality label + select {width:100%;}
  #stellar-quality small[hidden] {display:none;}
  #stellar-quality .panel {width:min(224px,calc(100vw - 42px));}
  #stellar-quality :is(select,small) + label {margin-top:12px;}
  #stellar-quality #dragon-apply {width:100%;background:#a94112;color:white;border-color:#ff9654;}
  #stellar-quality #dragon-apply:disabled {display:none;}
  #stellar-quality select { display:block;margin-top:6px;min-width:150px;padding:5px;color:#fff;background:#302728;border:1px solid #584543;border-radius:5px; }
  #dragon-stats {position:fixed;left:4px;top:26px;pointer-events:none;z-index:2147483646;background:#141216ed;color:#ffe1b1;padding:4px 6px;font:11px/1.35 monospace;border-left:2px solid #ff863a;white-space:pre;}
  .panel #dragon-stats {position:static;display:block;margin-top:6px;}
  .panel #dragon-stats[hidden] {display:none;}
</style>
<output id="dragon-stats" hidden aria-live="off"></output>
<details id="stellar-quality">
  <summary>Display</summary>
  <div class="panel">
    <label for="dragon-profile">Render / simulation chunks</label>
    <select id="dragon-profile">
      <option value="">In-game settings</option>
      <option value="lite">Dragon Lite · 2 / 2</option>
      <option value="balanced">Dragon Balanced · 6 / 4</option>
      <option value="extreme">Dragon Extreme · 8 / 6</option>
    </select>
    <label for="stellar-quality-select">Resolution</label>
    <select id="stellar-quality-select">
      <option value="auto">Auto</option>
      <option value="ultralite">Performance · 640×360</option>
      <option value="lite">Clear · 960×540</option>
      <option value="balanced">Balanced · 1280×720</option>
      <option value="hd1080">Full HD · 1920×1080</option>
      <option value="fullresolution">Native resolution</option>
    </select>
    <small id="quality-warning" role="status" hidden>Higher resolutions can lower FPS or cause a crash.</small>
    <label for="pack-mode">Models and textures</label>
    <select id="pack-mode">
      <option value="">Auto · Fast on Lite</option>
      <option value="fast">Fast</option>
      <option value="full">Full detail</option>
    </select>
    <small id="pack-info"></small>
    <button type="button" id="dragon-apply" disabled>Apply and reload</button>
    <small>Alt+H · Minimal HUD</small>
    <button type="button" id="dragon-meter" aria-pressed="false">Show terrain stats</button>
    <button type="button" id="stellar-hide-overlay">Hide panel · Ctrl+Shift+H</button>
  </div>
</details>
<script>
(function () {
  var key = "dragonFistQuality";
  var modes = ["ultralite", "lite", "balanced", "hd1080", "fullresolution"];
  var params = new URLSearchParams(location.search);
  var mode = modes.find(function (name) { return params.has(name); }) || "auto";
  try {
    if (mode === "auto" && params.has("auto")) localStorage.setItem(key, "auto");
    if (mode === "auto" && !params.has("auto")) {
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
    try { localStorage.setItem("dragonFistOverlayHidden", hidden ? "1" : "0"); } catch (e) {}
  }
  try { overlay.hidden = localStorage.getItem("dragonFistOverlayHidden") === "1"; } catch (e) {}
  document.getElementById("stellar-hide-overlay").addEventListener("click", function () {
    setOverlayHidden(true);
  });
  document.addEventListener("keydown", function (event) {
    if (event.ctrlKey && event.shiftKey && event.code === "KeyH" && !event.repeat) {
      event.preventDefault();
      setOverlayHidden(!overlay.hidden);
    }
  }, true);
  var meter = document.getElementById("dragon-meter");
  var stats = document.getElementById("dragon-stats");
  var timer;
  var panel = meter.parentNode;
  function updateStats() {
    if (document.hidden) return;
    var pool = window.__meshWorkerPool;
    var target = pool && pool.ready > 0 ? document.body : panel;
    if (stats.parentNode !== target) target.appendChild(stats);
    var ms = pool && pool.frameP95Ms;
    var label = pool ? "Workers " + pool.ready + "  ·  Queue " + pool.queuedSections +
        "  ·  Busy " + pool.inFlight +
        (ms > 0 ? "\\nFrame time P95  " + ms.toFixed(1) + " ms" : "") :
        "Waiting for terrain";
    if (stats.textContent !== label) stats.textContent = label;
  }
  meter.addEventListener("click", function () {
    stats.hidden = !stats.hidden;
    meter.setAttribute("aria-pressed", String(!stats.hidden));
    meter.textContent = stats.hidden ? "Show terrain stats" : "Hide terrain stats";
    if (stats.hidden) clearInterval(timer);
    else { updateStats(); timer = setInterval(updateStats, 1000); }
  });
  var profile = document.getElementById("dragon-profile");
  var apply = document.getElementById("dragon-apply");
  var active = params.get("profile");
  if (["lite","balanced","extreme"].indexOf(active) < 0) active = "";
  var packs = document.getElementById("pack-mode");
  var packMode = params.get("packmode");
  if (packMode !== "fast" && packMode !== "full") packMode = "";
  packs.value = packMode;
  profile.value = active;
  select.value = mode;
  function checkChanges() {
    var fast = packs.value === "fast" || (!packs.value && profile.value === "lite");
    document.getElementById("pack-info").textContent = fast
      ? "Fewer distant item copies. No blending between texture frames."
      : "Original item stacks and texture animations.";
    document.getElementById("quality-warning").hidden = ["balanced","hd1080","fullresolution"].indexOf(select.value) < 0;
    apply.disabled = profile.value === active && select.value === mode && packs.value === packMode;
  }
  checkChanges();
  packs.addEventListener("change", checkChanges);
  select.addEventListener("change", checkChanges);
  profile.addEventListener("change", checkChanges);
  apply.addEventListener("click", function () {
    if (profile.value) params.set("profile", profile.value);
    else params.delete("profile");
    if (packs.value) params.set("packmode", packs.value);
    else params.delete("packmode");
    params.delete("auto");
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
