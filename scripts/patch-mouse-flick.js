#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const file = process.argv[2];
if (!file) throw new Error("Usage: node patch-mouse-flick.js PlatformInput.java");
let source = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
function replaceOnce(before, after) {
  const at = source.indexOf(before);
  if (at < 0 || source.indexOf(before, at + before.length) >= 0) {
    throw new Error(`Expected one mouse input marker: ${before}`);
  }
  source = source.slice(0, at) + after + source.slice(at + before.length);
}

replaceOnce("private static boolean pointerLockFlag = false;",
  "private static boolean pointerLockFlag = false;\n\tprivate static boolean ignoreFirstLockedMove = false;");
replaceOnce(`}else {
						mouseDX += evt.getMovementX();
						mouseDY += -evt.getMovementY();
					}`, `}else {
						double dx = evt.getMovementX();
						double dy = evt.getMovementY();
						// Chrome may emit a synthetic jump when Pointer Lock starts or the
						// browser cursor is recentered. Ignore that edge and isolated outliers.
						int limitX = Math.min(240, Math.max(96, canvas.getClientWidth() / 3));
						int limitY = Math.min(240, Math.max(96, canvas.getClientHeight() / 3));
						if(ignoreFirstLockedMove) {
							ignoreFirstLockedMove = false;
						}else if(Math.abs(dx) <= limitX && Math.abs(dy) <= limitY) {
							mouseDX += dx;
							mouseDY += -dy;
						}
					}`);
replaceOnce(`private static void reconcilePointerLockState() {
		boolean wasGrabbed = pointerLockFlag;
		boolean grab = isPointerLockedImpl();`, `private static void reconcilePointerLockState() {
		boolean wasGrabbed = pointerLockFlag;
		boolean grab = isPointerLockedImpl();
		if(grab != wasGrabbed) {
			mouseDX = 0.0D;
			mouseDY = 0.0D;
			ignoreFirstLockedMove = grab;
		}`);
replaceOnce(`public static void mouseSetGrabbed(boolean grab) {
`, `public static void mouseSetGrabbed(boolean grab) {
		if(!grab) ignoreFirstLockedMove = false;
`);

fs.writeFileSync(file, source);
console.log("Filtered Pointer Lock re-entry and isolated mouse movement spikes");
