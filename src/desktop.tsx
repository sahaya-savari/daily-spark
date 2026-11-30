import React from "react";
import ReactDOM from "react-dom/client";
import { StandaloneApp } from "./components/app/StandaloneApp";
import { openUrl } from "@tauri-apps/plugin-opener";
import "./styles.css";

document.documentElement.dataset.desktop = "true";
document.title = "Daily Spark";
document.addEventListener("click", (event) => {
  const link = event.target instanceof Element ? event.target.closest("a") : null;
  if (!link || !/^(https?:|mailto:)/i.test(link.href)) return;
  event.preventDefault();
  void openUrl(link.href).catch(console.error);
});

class DesktopBoundary extends React.Component<React.PropsWithChildren, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return <main className="grid min-h-dvh place-items-center bg-background p-8 text-foreground">
      <div className="max-w-md space-y-4">
        <h1 className="text-xl font-bold">Daily Spark could not open</h1>
        <p>Your saved habits stay on this computer. Reopen the app to try again.</p>
        <button className="rounded-xl bg-primary px-5 py-3 text-primary-foreground" onClick={() => location.reload()}>Try again</button>
      </div>
    </main>;
  }
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode><DesktopBoundary><StandaloneApp /></DesktopBoundary></React.StrictMode>,
);
