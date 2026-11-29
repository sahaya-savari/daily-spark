import { Capacitor } from "@capacitor/core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { registerServiceWorker, UpdateToast } from "./pwa";
import { createElement } from "react";
import { render, act } from "@testing-library/react";
import * as updates from "./updateCheck";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("service worker registration", () => {
  it("registers when the lazy app mounts after window load", () => {
    const register = vi.fn().mockResolvedValue({});
    vi.spyOn(document, "readyState", "get").mockReturnValue("complete");
    vi.stubGlobal("navigator", { serviceWorker: { register } });

    registerServiceWorker();

    expect(register).toHaveBeenCalledWith("/sw.js", { scope: "/" });
  });

  it("waits for load and registers only once when mounted earlier", () => {
    const register = vi.fn().mockResolvedValue({});
    vi.spyOn(document, "readyState", "get").mockReturnValue("loading");
    vi.stubGlobal("navigator", { serviceWorker: { register } });

    registerServiceWorker();
    expect(register).not.toHaveBeenCalled();
    window.dispatchEvent(new Event("load"));
    window.dispatchEvent(new Event("load"));
    expect(register).toHaveBeenCalledTimes(1);
  });

  it("does not register inside the native app", () => {
    vi.spyOn(Capacitor, "isNativePlatform").mockReturnValue(true);
    const listen = vi.spyOn(window, "addEventListener");
    registerServiceWorker();
    expect(listen).not.toHaveBeenCalled();
  });
});

it("checks installed-app updates again on resume and removes listeners on unmount", async () => {
  vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  vi.spyOn(updates, "isNativeOrDesktop").mockReturnValue(true);
  const check=vi.spyOn(updates, "checkForNativeOrDesktopUpdate").mockResolvedValue(null);
  const view=render(createElement(UpdateToast));
  await act(async()=>{});
  expect(check).toHaveBeenCalledTimes(1);
  await act(async()=>{window.dispatchEvent(new Event("focus"));});
  expect(check).toHaveBeenCalledTimes(2);
  view.unmount();
  window.dispatchEvent(new Event("focus"));
  expect(check).toHaveBeenCalledTimes(2);
});
