import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";

// localStorage can throw (private mode, blocked site data), so every access is guarded.
function readStoredTheme() {
    try {
        const value = window.localStorage.getItem(STORAGE_KEY);
        return value === "light" || value === "dark" ? value : null;
    } catch {
        return null;
    }
}

function writeStoredTheme(theme) {
    try {
        window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
        // Persistence is a convenience; the toggle still works for this session.
    }
}

function clearStoredTheme() {
    try {
        window.localStorage.removeItem(STORAGE_KEY);
    } catch {
        // Nothing stored means nothing to clear.
    }
}

// Dark is the fallback when the browser cannot say what the system prefers.
function getSystemTheme() {
    if (typeof window.matchMedia !== "function") {
        return "dark";
    }

    return window.matchMedia(DARK_QUERY).matches ? "dark" : "light";
}

/**
 * Theme state that survives reloads.
 * An explicit choice (the toggle) is stored and always wins. Until the visitor
 * makes one, the theme follows the operating system and tracks changes to it.
 */
function useTheme() {
    const [theme, setTheme] = useState(() => readStoredTheme() ?? getSystemTheme());
    const [isSystem, setIsSystem] = useState(() => readStoredTheme() === null);

    useEffect(() => {
        if (typeof window.matchMedia !== "function") {
            return undefined;
        }

        const query = window.matchMedia(DARK_QUERY);

        function handleSystemChange(event) {
            if (readStoredTheme() === null) {
                setTheme(event.matches ? "dark" : "light");
            }
        }

        query.addEventListener("change", handleSystemChange);

        return () => {
            query.removeEventListener("change", handleSystemChange);
        };
    }, []);

    const toggleTheme = useCallback(() => {
        const next = theme === "light" ? "dark" : "light";

        setTheme(next);
        setIsSystem(false);
        writeStoredTheme(next);
    }, [theme]);

    const followSystemTheme = useCallback(() => {
        clearStoredTheme();
        setIsSystem(true);
        setTheme(getSystemTheme());
    }, []);

    // Mirror the resolved theme on <html> so the page background and form controls
    // match before and after React renders (index.html sets the first value).
    useEffect(() => {
        document.documentElement.dataset.theme = theme;
    }, [theme]);

    return [theme, toggleTheme, isSystem, followSystemTheme];
}

export default useTheme;
