import { Link } from "react-router-dom";

// Absolute http(s) URLs open in a new tab; everything else is an in-app route.
function isExternal(href) {
    return /^https?:\/\//i.test(href);
}

function ItemLink({ href, children, ...props }) {
    if (isExternal(href)) {
        return (
            <a href={href} target="_blank" rel="noreferrer" {...props}>
                {children}
            </a>
        );
    }

    return (
        <Link to={href} {...props}>
            {children}
        </Link>
    );
}

export default ItemLink;
