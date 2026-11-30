import { version } from "../../package.json";
import release from "../../release.config.json";

/** Compiled asset version, shared with the Android build version source. */
export const APP_VERSION = version;
export const APP_BUILD_NUMBER = release.buildNumber;
export const APP_RELEASE_STATUS = release.status;
