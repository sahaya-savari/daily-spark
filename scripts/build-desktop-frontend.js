import { build } from "vite";
import { renameSync } from "node:fs";
import { resolve } from "node:path";

// Excludes APKs, old launchers, website routes and the service worker.
await build({ mode: "desktop" });
renameSync(resolve("dist-native/desktop.html"), resolve("dist-native/index.html"));
