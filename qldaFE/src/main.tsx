// main.tsx
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./routers/App";
import "./index.css"
import { AuthProvider } from "./context/AuthContext";
import React from "react";
// import 'antd/dist/reset.css';

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <AuthProvider>
      <React.StrictMode>
        <App />
      </React.StrictMode>,
    </AuthProvider>
  </BrowserRouter>
);
