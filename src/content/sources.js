// What may be synchronized from where. Curated: the sync job reads this and never
// writes it. Everything must be public without signing in.

export const syncSources = {
    letterboxd: { username: "arwhutt" },
    // The sheet ID and key are never written here; see docs/favorites-setup.md.
    favorites: {
        sheetName: "TV Shows",
        limit: 10, // how many to publish and show, up to 25
        hidden: [], // titles to keep off the site
    },
    github: {
        username: "arwaadrahman",
        // Only dates, counts and hashes are published, never commit messages.
        repositories: ["arwaadrahman/personal-website"],
    },
};
