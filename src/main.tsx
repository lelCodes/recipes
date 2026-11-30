import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { seedDefaultTheme } from "@lelcodes/ui";
import "@lelcodes/ui/theme.css";
import "./index.css";
import App from "./App.tsx";
import { pathFromLegacyHash } from "./route";

// Old hash links (#/cranberry-sauce) move to the recipe's own page.
const legacy = pathFromLegacyHash(window.location.hash);
if (legacy) window.location.replace(legacy);

seedDefaultTheme();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
