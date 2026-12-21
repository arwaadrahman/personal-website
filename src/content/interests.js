// Current Rotation: one thing being listened to, watched and read. The owner reviews
// it weekly (docs/publishing.md). Each item has a stable id.
//
// Two kinds of item are supported:
//   picture : id, label, value, href, coverLabel, cover { src, width, height }
//   status  : id, label, value, href, statusType
//   plain   : id, label, value, href (no artwork; used where none is licensed)
// An item that is not confirmed is removed, not left to go stale.

export const currentRotation = [
    {
        id: "listening",
        label: "Listening",
        value: "The 1975",
        href: "https://open.spotify.com/search/The%201975",
    },
    {
        id: "watching",
        label: "Watching",
        value: "Star Wars: The Clone Wars",
        href: "https://www.imdb.com/find/?q=Star+Wars%3A+The+Clone+Wars",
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
