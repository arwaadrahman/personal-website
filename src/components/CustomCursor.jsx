import { useEffect, useRef, useState, useSyncExternalStore } from "react";

// The custom cursor is only for a precise pointer that can hover (mouse, trackpad).
const FINE_POINTER = "(hover: hover) and (pointer: fine)";
// closest() walks up from whatever is under the pointer, so an icon, span or image
// inside a link or button counts as that link or button.
const INTERACTIVE =
    "a[href], button, summary, label, select, [role='button'], [role='link'], [role='menuitem'], [tabindex]:not([tabindex='-1'])";
// Text entry keeps the native caret/I-beam, so the custom cursor steps aside there.
const NATIVE = "input, textarea, select, [contenteditable='true']";

function subscribe(onChange) {
    const query = window.matchMedia(FINE_POINTER);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
}

function hasFinePointer() {
    return window.matchMedia(FINE_POINTER).matches;
}

/**
 * A small dot and ring that replace the arrow. The native cursor is hidden only
 * while this is active (a fine pointer has moved over the page), so touch, keyboard
 * and any failure leave the system cursor untouched. Position is written straight to
 * the elements, never through React state, so it cannot lag.
 */
function CustomCursor() {
    const isEnabled = useSyncExternalStore(subscribe, hasFinePointer);
    const [isActive, setIsActive] = useState(false);
    const dot = useRef(null);
    const ring = useRef(null);
    const last = useRef(null);
    // Set when the cursor could not be drawn; the native cursor then stays for good.
    const failed = useRef(false);

    // The elements mount after the first move; put them where the pointer is.
    useEffect(() => {
        if (isActive && last.current && dot.current && ring.current) {
            const [x, y] = last.current;
            const move = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;

            dot.current.style.transform = move;
            ring.current.style.transform = move;
        }
    }, [isActive]);

    useEffect(() => {
        if (!isEnabled) {
            return undefined;
        }

        const root = document.documentElement;

        function place(x, y) {
            last.current = [x, y];
            const move = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;

            if (dot.current && ring.current) {
                dot.current.style.transform = move;
                ring.current.style.transform = move;
            }
        }

        function show(on) {
            setIsActive(on);
            root.classList.toggle("hasCustomCursor", on);
        }

        function describe(target) {
            const native = Boolean(target?.closest(NATIVE));

            root.classList.toggle("cursorNative", native);
            ring.current?.classList.toggle("cursorHover", Boolean(target?.closest(INTERACTIVE)));
        }

        // The arrow is hidden only if the replacement is really on screen. If a style
        // or an extension hides it, give the native cursor back.
        function verifyDrawn() {
            const el = ring.current;

            if (el && (getComputedStyle(el).display === "none" || el.offsetWidth === 0)) {
                failed.current = true;
                show(false);
            }
        }

        function handleMove(event) {
            // A hybrid device can have a fine pointer and still be touched.
            if (failed.current || event.pointerType === "touch" || event.pointerType === "pen") {
                show(false);
                return;
            }

            const first = !root.classList.contains("hasCustomCursor");

            show(true);
            place(event.clientX, event.clientY);
            describe(event.target instanceof Element ? event.target : null);

            if (first) {
                requestAnimationFrame(() => requestAnimationFrame(verifyDrawn));
            }
        }

        // Content can move under a still pointer (scrolling); keep the hover state true.
        let scrolling = false;

        function handleScroll() {
            if (scrolling || !last.current || !root.classList.contains("hasCustomCursor")) {
                return;
            }

            scrolling = true;
            requestAnimationFrame(() => {
                scrolling = false;
                const [x, y] = last.current;
                describe(document.elementFromPoint(x, y));
            });
        }

        function handleLeave() {
            show(false);
        }

        window.addEventListener("pointermove", handleMove);
        window.addEventListener("pointerdown", handleMove);
        root.addEventListener("pointerleave", handleLeave);
        window.addEventListener("blur", handleLeave);
        window.addEventListener("scroll", handleScroll, { passive: true });

        return () => {
            window.removeEventListener("scroll", handleScroll);
            window.removeEventListener("pointermove", handleMove);
            window.removeEventListener("pointerdown", handleMove);
            root.removeEventListener("pointerleave", handleLeave);
            window.removeEventListener("blur", handleLeave);
            root.classList.remove("hasCustomCursor", "cursorNative");
        };
    }, [isEnabled]);

    if (!isEnabled || !isActive) {
        return null;
    }

    return (
        <div aria-hidden="true">
            <div ref={ring} className="cursorRing" />
            <div ref={dot} className="cursorDot" />
        </div>
    );
}

export default CustomCursor;
