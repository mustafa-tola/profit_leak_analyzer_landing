import "./index.css";
import ReactDOM from "react-dom/client";
import { App } from "./App";

const rootEl = document.getElementById("root");

if (rootEl) {
  const app = <App />;

  // Public documents are prerendered at build time (see scripts/prerender.mjs),
  // so they must hydrate to preserve the existing DOM. The private application
  // shell ships an empty root and renders from scratch.
  if (rootEl.dataset.prerendered === "true") {
    ReactDOM.hydrateRoot(rootEl, app);
  } else {
    ReactDOM.createRoot(rootEl).render(app);
  }
}
