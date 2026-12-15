import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    {/* BrowserRouter envuelve toda la app para poder usar rutas y Links */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);