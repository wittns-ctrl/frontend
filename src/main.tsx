import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { AccessibilityProvider } from "./context/AccessibilityContext";
import { AuthProvider } from "./context/AuthContext";
import { ChatProvider } from "./context/ChatContext";
import { NotificationProvider } from "./context/NotificationContext";
import { ProgressProvider } from "./context/ProgressContext";
import { StudySessionProvider } from "./context/StudySessionContext";
import { ThemeProvider } from "./context/ThemeContext";
import App from "./App";
import "./index.css";

const initialTheme =
  (localStorage.getItem("studz-theme") as "light" | "dark" | null) ??
  (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
document.documentElement.classList.add(initialTheme);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <AccessibilityProvider>
        <AuthProvider>
          <NotificationProvider>
            <ProgressProvider>
              <StudySessionProvider>
              <ChatProvider>
                <BrowserRouter>
                  <App />
                </BrowserRouter>
              </ChatProvider>
              </StudySessionProvider>
            </ProgressProvider>
          </NotificationProvider>
        </AuthProvider>
      </AccessibilityProvider>
    </ThemeProvider>
  </StrictMode>,
);
