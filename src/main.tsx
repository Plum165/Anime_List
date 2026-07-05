import React from "react";
import ReactDOM from "react-dom/client";
import { HashRouter } from "react-router-dom";
import App from "./App";
import { UiProvider } from "./components/layout/UiProvider";
import "./styles/globals.css";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <HashRouter>
      <UiProvider>
        <App />
      </UiProvider>
    </HashRouter>
  </React.StrictMode>,
);
