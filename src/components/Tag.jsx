// The one tag: status labels, highlights, Current Rotation labels and technology
// chips are all this component. Size, shape and type are fixed in CSS (.tag);
// a variant changes colour only, and `dot` adds the status dot.

const STATUS_VARIANTS = {
    "in-progress": "progress",
    planned: "planned",
    completed: "complete",
    "term-concluded": "complete",
};

// Maps a record's statusType to a tag variant; anything unknown stays neutral.
function statusVariant(statusType) {
    return STATUS_VARIANTS[statusType] ?? "neutral";
}

function Tag({ variant = "neutral", dot = false, as: Element = "span", className = "", children }) {
    return (
        <Element className={`tag tag--${variant} ${className}`.trim()}>
            {dot && <span className="tagDot" aria-hidden="true" />}
            {children}
        </Element>
    );
}

// A status tag: colour and dot come from the statusType.
export function StatusTag({ statusType, children, className }) {
    return (
        <Tag variant={statusVariant(statusType)} dot className={className}>
            {children}
        </Tag>
    );
}

// A list of technology chips.
export function TagList({ items, label = "Technology", className = "" }) {
    return (
        <ul className={`tagList ${className}`.trim()} aria-label={label}>
            {items.map((item) => (
                <li key={item}>
                    <Tag>{item}</Tag>
                </li>
            ))}
        </ul>
    );
}

export default Tag;
