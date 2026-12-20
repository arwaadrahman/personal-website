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
    // The API key and username are server-side environment variables.
    music: {
        provider: "lastfm",
        limit: 5,
        // Last.fm must approve public pages in writing (API terms, clause 2.5).
        // Set to the approval date, "YYYY-MM-DD"; until then nothing is written.
        writtenApproval: null,
    },
    github: {
        username: "arwaadrahman",
        // Only dates, counts and hashes are published, never commit messages.
        repositories: ["arwaadrahman/personal-website"],
    },
};
