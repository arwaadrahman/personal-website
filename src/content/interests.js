// Current Rotation: one thing being listened to, watched and read. The owner reviews
// it weekly (docs/publishing.md). Each item has a stable id.
//
// Two kinds of item are supported:
//   picture : id, label, value, href, coverLabel, cover { src, width, height }
//   status  : id, label, value, href, statusType
// An item that is not confirmed is removed, not left to go stale.

export const currentRotation = [
    {
        id: "listening",
        label: "Listening",
        value: "The Neighbourhood",
        href: "https://open.spotify.com/artist/77SW9BnxLY8rJ0RciFqkHh",
        coverLabel: "Music",
        cover: { src: "/current-rotation/the-neighbourhood.jpg", width: 900, height: 900 },
    },
    {
        id: "watching",
        label: "Watching",
        value: "The Bear",
        href: "https://www.imdb.com/title/tt14452776/",
        coverLabel: "Show",
        cover: { src: "/current-rotation/the-bear.jpg", width: 1000, height: 1000 },
    },
    {
        id: "reading",
        label: "Reading",
        value: "Sunrise on the Reaping",
        href: "https://www.goodreads.com/book/show/214331246.Sunrise_on_the_Reaping",
        coverLabel: "Book",
        cover: { src: "/current-rotation/sunrise-on-the-reaping.jpg", width: 640, height: 637 },
    },
];
