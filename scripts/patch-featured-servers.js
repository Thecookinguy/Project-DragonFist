#!/usr/bin/env node
"use strict";

const fs = require("node:fs");

const file = process.argv[2];
if (!file) {
  console.error("Usage: node scripts/patch-featured-servers.js SOURCE_FILE");
  process.exit(2);
}
let source = fs.readFileSync(file, "utf8");
const marker = "      this.servers.load();";
if (source.indexOf(marker) < 0 || source.indexOf(marker, source.indexOf(marker) + marker.length) >= 0) {
  throw new Error("Expected exactly one server list load call");
}
source = source.replace(marker, `${marker}
      // Add configured featured servers to existing and new browser profiles.
      // A saved address is left alone so players keep their own settings.
      boolean addedFeaturedServer = false;
      for (net.lax1dude.eaglercraft.v1_8.internal.IClientConfigAdapter.DefaultServer entry
            : EagRuntime.getConfiguration().getDefaultServerList()) {
         if (this.servers.get(entry.addr) != null) continue;
         ServerData featured = new ServerData(entry.name, entry.addr, ServerData.Type.OTHER);
         if (net.lax1dude.eaglercraft.v1_8.socket.AddressResolver.looksLikeEaglerXAddress(entry.addr)) {
            featured.setConnectionMode(ServerData.ConnectionMode.EAGLERX);
         }
         this.servers.add(featured, false);
         addedFeaturedServer = true;
      }
      if (addedFeaturedServer) this.servers.save();`);
fs.writeFileSync(file, source);
console.log(`Patched featured server loading in ${file}`);
