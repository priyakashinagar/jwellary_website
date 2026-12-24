import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles/global.css";
import "./styles/components.css";
import "./styles/pages.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// Fade out the HTML splash once the app has painted
const splash = document.getElementById("splash");
if (splash) {
  setTimeout(() => {
    splash.classList.add("is-done");
    splash.addEventListener("transitionend", () => splash.remove(), { once: true });
  }, 900);
}
