import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

// Link navigation keeps the previous scroll offset, which a full page load used to reset.
// Back/forward (POP) is left alone so the browser can restore its saved position.
function ScrollToTop() {
    const { pathname } = useLocation();
    const navigationType = useNavigationType();

    useEffect(() => {
        if (navigationType !== "POP") {
            window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        }
    }, [pathname, navigationType]);

    return null;
}

export default ScrollToTop;
