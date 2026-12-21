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
import ProjectsPage from "./pages/ProjectsPage";
import LearningPage from "./pages/LearningPage";
import NotFoundPage from "./pages/NotFoundPage";
import { staticRoutes } from "./content/routes";
import useTheme from "./hooks/useTheme";
import "./App.css";

// One entry per path in content/routes.js, which also feeds sitemap.xml.
const STATIC_PAGES = {
  "/": <HomeDashboard />,
  "/projects": <ProjectsPage />,
  "/about": <AboutPage />,
  "/coursework": <CourseworkPage />,
  "/learning": <LearningPage />,
};

function App() {
  const [theme, toggleTheme, isSystemTheme, followSystemTheme] = useTheme();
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
          isSystemTheme={isSystemTheme}
          onUseSystemTheme={followSystemTheme}
          onContactOpen={openContact}
        />

        <Routes>
          {staticRoutes.map(({ path }) => (
            <Route key={path} path={path} element={STATIC_PAGES[path]} />
          ))}
          <Route path="/projects/:projectSlug" element={<ProjectPage />} />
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