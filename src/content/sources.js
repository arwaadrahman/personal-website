// What may be collected, and from where. Curated: the sync job reads this and never
// writes it. Collected data goes to private drafts only (docs/publishing.md).

export const syncSources = {
    // The sheet ID and key are never written here; see docs/favorites-setup.md.
    favorites: {
        sheetName: "TV Shows",
        limit: 5, // how many candidates to put in the private draft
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
};
