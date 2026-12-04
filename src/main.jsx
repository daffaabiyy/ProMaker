import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";
import "./slider.css";
import "./motion.css";
import { initMotion } from "./motion.js";
import { inject } from "@vercel/analytics";

inject();
initMotion({ reveal: [".tool", ".step", ".faq-item",  ".cta-in", ".sec-head"], magnet: [".btn-primary", ".btn-light"] });
createRoot(document.getElementById("root")).render(<App />);
