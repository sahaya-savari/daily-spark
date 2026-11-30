import { version } from "../../package.json";
import desktopConfig from "../../src-tauri/tauri.conf.json";

/** Compiled asset version, shared with the Android build version source. */
export const APP_VERSION = import.meta.env.MODE === "desktop" ? desktopConfig.version : version;
