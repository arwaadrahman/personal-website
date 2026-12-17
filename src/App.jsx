import { useCallback, useState } from "react";
import { Analytics } from "@vercel/analytics/react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import HomeDashboard from "./components/HomeDashboard";
import CustomCursor from "./components/CustomCursor";
import ContactModal from "./components/ContactModal";
import ScrollToTop from "./components/ScrollToTop";
import ProjectPage from "./pages/ProjectPage";
import CourseworkPage from "./pages/CourseworkPage";
import AboutPage from "./pages/AboutPage";
import NotFoundPage from "./pages/NotFoundPage";
import useTheme from "./hooks/useTheme";
import "./App.css";

function App() {
  const [theme, toggleTheme] = useTheme();
  const [isContactOpen, setIsContactOpen] = useState(false);

  // Stable identities: ContactModal re-runs its focus management whenever onClose
  // changes, so an inline arrow would pull focus back to the close button on any
  // App re-render (for example an OS theme change) while the dialog is open.
  const openContact = useCallback(() => setIsContactOpen(true), []);
  const closeContact = useCallback(() => setIsContactOpen(false), []);

  return (
    <BrowserRouter>
      <ScrollToTop />

      <div className={`appShell ${theme === "dark" ? "themeDark" : "themeLight"}`}>
        <CustomCursor />

        <Header
          theme={theme}
          onThemeToggle={toggleTheme}
          onContactOpen={openContact}
        />

        <Routes>
          <Route path="/" element={<HomeDashboard />} />
          <Route path="/projects/:projectSlug" element={<ProjectPage />} />
          <Route path="/coursework" element={<CourseworkPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>

        <ContactModal
          isOpen={isContactOpen}
          onClose={closeContact}
        />

        <Analytics />
      </div>
    </BrowserRouter>
  );
}

export default App;