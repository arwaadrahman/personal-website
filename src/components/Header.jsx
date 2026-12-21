import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { profile, showcaseProjects } from "../content";
import { projectPath } from "../content/routes";

function Header({ theme, onThemeToggle, onContactOpen }) {
    const [isProjectsOpen, setIsProjectsOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isHeaderHidden, setIsHeaderHidden] = useState(false);
    const dropdownRef = useRef(null);
    const dropdownButtonRef = useRef(null);
    const menuButtonRef = useRef(null);
    const openedByHover = useRef(false);

    function closeProjects() {
        openedByHover.current = false;
        setIsProjectsOpen(false);
    }

    function closeMobileMenu() {
        setIsMobileMenuOpen(false);
        setIsProjectsOpen(false);
    }

    function openContactFromMenu() {
        // Closing the menu hides this button, so hand focus to the Menu button first.
        // The dialog records the focused element and returns focus to it on close.
        menuButtonRef.current.focus();
        closeMobileMenu();
        onContactOpen();
    }

    function openContact(event) {
        // Some browsers do not focus a button on click, which would leave the dialog
        // with nothing to restore focus to.
        event.currentTarget.focus();
        onContactOpen();
    }

    // Hover opens the dropdown for a mouse only. A touch tap or a key press is
    // handled by the button's click, so one tap cannot open and close it again.
    function handleDropdownEnter(event) {
        if (event.pointerType === "mouse") {
            openedByHover.current = true;
            setIsProjectsOpen(true);
        }
    }

    function handleDropdownLeave(event) {
        // Never hide a link that currently has keyboard focus.
        if (event.pointerType === "mouse" && !event.currentTarget.querySelector(":focus-visible")) {
            closeProjects();
        }
    }

    function handleDropdownBlur(event) {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
            closeProjects();
        }
    }

    useEffect(() => {
        if (!isProjectsOpen && !isMobileMenuOpen) {
            return undefined;
        }

        function handleKeyDown(event) {
            if (event.key !== "Escape") {
                return;
            }

            if (isProjectsOpen) {
                if (dropdownRef.current.contains(document.activeElement)) {
                    dropdownButtonRef.current.focus();
                }
                openedByHover.current = false;
                setIsProjectsOpen(false);
                return;
            }

            setIsMobileMenuOpen(false);
            menuButtonRef.current.focus();
        }

        function handlePointerDown(event) {
            if (isProjectsOpen && !dropdownRef.current.contains(event.target)) {
                openedByHover.current = false;
                setIsProjectsOpen(false);
            }
        }

        document.addEventListener("keydown", handleKeyDown);
        document.addEventListener("pointerdown", handlePointerDown);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.removeEventListener("pointerdown", handlePointerDown);
        };
    }, [isProjectsOpen, isMobileMenuOpen]);

    useEffect(() => {
        let lastScrollY = window.scrollY;
        let ticking = false;

        function updateHeader() {
            const currentScrollY = window.scrollY;
            const scrollDifference = currentScrollY - lastScrollY;

            if (currentScrollY < 80 || isMobileMenuOpen) {
                setIsHeaderHidden(false);
            } else if (scrollDifference > 8) {
                setIsHeaderHidden(true);
            } else if (scrollDifference < -8) {
                setIsHeaderHidden(false);
            }

            lastScrollY = currentScrollY;
            ticking = false;
        }

        function handleScroll() {
            if (!ticking) {
                window.requestAnimationFrame(updateHeader);
                ticking = true;
            }
        }

        window.addEventListener("scroll", handleScroll, { passive: true });

        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, [isMobileMenuOpen]);

    return (
        <header className={`header ${isHeaderHidden ? "headerHidden" : ""}`}>
            <Link className="namePlate" to="/about" onClick={closeMobileMenu}>
                {profile.name}
            </Link>

            <NavLink className="mobileHomeButton" to="/" onClick={closeMobileMenu}>
                Home
            </NavLink>

            <nav
                id="main-navigation"
                className={`mainNav ${isMobileMenuOpen ? "mobileOpen" : ""}`}
                aria-label="Main navigation"
            >
                <NavLink to="/" onClick={closeMobileMenu}>
                    Home
                </NavLink>

                <div
                    ref={dropdownRef}
                    className={`navDropdown ${isProjectsOpen ? "open" : ""}`}
                    onPointerEnter={handleDropdownEnter}
                    onPointerLeave={handleDropdownLeave}
                    onBlur={handleDropdownBlur}
                >
                    <button
                        ref={dropdownButtonRef}
                        type="button"
                        aria-expanded={isProjectsOpen}
                        aria-controls="project-navigation-menu"
                        onClick={() =>
                            setIsProjectsOpen((current) => openedByHover.current || !current)
                        }
                    >
                        Projects <span aria-hidden="true">▾</span>
                    </button>

                    <div className="dropdownMenu" id="project-navigation-menu">
                        <NavLink to="/projects" end onClick={closeMobileMenu}>
                            All projects
                        </NavLink>
                        {showcaseProjects.map((project) => (
                            <NavLink
                                key={project.slug}
                                to={projectPath(project.slug)}
                                onClick={closeMobileMenu}
                            >
                                {project.shortTitle}
                            </NavLink>
                        ))}
                    </div>
                </div>

                <NavLink to="/coursework" onClick={closeMobileMenu}>
                    Coursework
                </NavLink>

                <NavLink to="/learning" onClick={closeMobileMenu}>
                    Learning
                </NavLink>

                <button
                    className="mobileConnectNavButton"
                    type="button"
                    onClick={openContactFromMenu}
                >
                    Connect
                </button>
            </nav>

            <div className="navActions">
                <button
                    className="actionButton modeButton"
                    type="button"
                    onClick={onThemeToggle}
                    aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
                >
                    <svg
                        className="modeIcon"
                        data-icon={theme === "dark" ? "sun" : "moon"}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        aria-hidden="true"
                        focusable="false"
                    >
                        {theme === "dark" ? (
                            <>
                                <circle cx="12" cy="12" r="4" />
                                <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                            </>
                        ) : (
                            <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" />
                        )}
                    </svg>
                </button>

                <button className="actionButton connectButton" type="button" onClick={openContact}>
                    Connect
                </button>
            </div>

            <button
                ref={menuButtonRef}
                className="mobileMenuButton"
                type="button"
                aria-controls="main-navigation"
                aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={isMobileMenuOpen}
                onClick={() => setIsMobileMenuOpen((current) => !current)}
            >
                <span className="hamburger" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                </span>
            </button>
        </header>
    );
}

export default Header;
