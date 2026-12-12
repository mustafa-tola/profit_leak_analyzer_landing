import "./index.css";
import ReactDOM from "react-dom/client";
import { ClerkProvider } from "@clerk/clerk-react";
import { App } from "./App";

const rootEl = document.getElementById("root");
const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (rootEl) {
  const app = publishableKey ? (
    <ClerkProvider publishableKey={publishableKey} afterSignOutUrl="/">
      <App />
    </ClerkProvider>
  ) : (
    <App />
  );

  // Public documents are prerendered at build time (see scripts/prerender.mjs),
  // so they must hydrate to preserve the existing DOM. The private application
  // shell ships an empty root and renders from scratch.
  if (rootEl.dataset.prerendered === "true") {
    ReactDOM.hydrateRoot(rootEl, app);
  } else {
    ReactDOM.createRoot(rootEl).render(app);
  }
}
