import { useEffect, useState, useSyncExternalStore } from "react";

// The custom cursor is only for a precise pointer that can hover (mouse, trackpad).
const FINE_POINTER = "(hover: hover) and (pointer: fine)";

function subscribe(onChange) {
    const query = window.matchMedia(FINE_POINTER);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
}

function hasFinePointer() {
    return window.matchMedia(FINE_POINTER).matches;
}

function CustomCursor() {
    const isEnabled = useSyncExternalStore(subscribe, hasFinePointer);
    const [cursor, setCursor] = useState(null);

    useEffect(() => {
        if (!isEnabled) {
            return undefined;
        }

        function handlePointerMove(event) {
            // A hybrid device can have a fine pointer and still be touched.
            if (event.pointerType === "touch") {
                setCursor(null);
                return;
            }

            const isInteractive = event.target.closest("a, button, .homeTile, .navDropdown");

            setCursor({ x: event.clientX, y: event.clientY, isHovering: Boolean(isInteractive) });
        }

        function handleLeave() {
            setCursor(null);
        }

        window.addEventListener("pointermove", handlePointerMove);
        window.addEventListener("pointerdown", handlePointerMove);
        document.documentElement.addEventListener("pointerleave", handleLeave);

        return () => {
            window.removeEventListener("pointermove", handlePointerMove);
            window.removeEventListener("pointerdown", handlePointerMove);
            document.documentElement.removeEventListener("pointerleave", handleLeave);
        };
    }, [isEnabled]);

    if (!isEnabled || !cursor) {
        return null;
    }

    const position = { left: `${cursor.x}px`, top: `${cursor.y}px` };

    return (
        <div aria-hidden="true">
            <div className="cursorDot" style={position} />
            <div className={`cursorRing ${cursor.isHovering ? "cursorHover" : ""}`} style={position} />
        </div>
    );
}

export default CustomCursor;
