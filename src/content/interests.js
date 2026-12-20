// Current interests ("Current Rotation"). Each item has a stable id so a later
// automated source can target one slot without touching the others.
//
// Three kinds of item:
//   picture : id, label, value, href, coverLabel, cover { src, width, height }
//   focus   : id, label, currentFocus: true (name, link and status come from the
//             project marked currentFocus)
//   status  : id, label, value, href, statusType

export const currentRotation = [
    {
        id: "reading",
        label: "On the shelf",
        value: "Sunrise on the Reaping",
        href: "https://www.goodreads.com/book/show/214331246.Sunrise_on_the_Reaping",
        coverLabel: "Book",
        cover: { src: "/current-rotation/sunrise-on-the-reaping.jpg", width: 640, height: 637 },
    },
    {
        id: "listening",
        label: "In the headphones",
        value: "The Neighbourhood",
        href: "https://open.spotify.com/artist/77SW9BnxLY8rJ0RciFqkHh",
        coverLabel: "Music",
        cover: { src: "/current-rotation/the-neighbourhood.jpg", width: 900, height: 900 },
    },
    {
        id: "building",
        label: "Building",
        currentFocus: true,
    },
    {
        id: "watching",
        label: "On screen",
        value: "The Bear",
        href: "https://www.imdb.com/title/tt14452776/",
        coverLabel: "Show",
        cover: { src: "/current-rotation/the-bear.jpg", width: 1000, height: 1000 },
    },
    {
        id: "playing",
        label: "Playing",
        value: "Uncharted: Legacy of Thieves Collection",
        href: "https://www.playstation.com/en-us/games/uncharted-legacy-of-thieves-collection/",
        coverLabel: "Game",
        cover: { src: "/current-rotation/uncharted-4.jpg", width: 1920, height: 1915 },
    },
    {
        id: "hyperfixation",
        label: "Hyperfixating on",
        value: "Website UI/UX Work",
        href: "/about",
        statusType: "in-progress",
    },
];
