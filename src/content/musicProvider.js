// Everything the site knows about a particular music data provider. The section
// and the synced records use only rank, name and link, so changing provider means
// changing this entry and adding an adapter in scripts/sync/sources.

export const MUSIC_PROVIDERS = {
    lastfm: {
        name: "Last.fm",
        // Catalogue pages only; images are excluded from Last.fm's API licence.
        artistUrl: /^https:\/\/www\.last\.fm\/music\/[A-Za-z0-9%+_.,'()!&*~;:@$=-]{1,300}$/,
        attribution: { label: "Powered by AudioScrobbler and Last.fm", url: "https://www.last.fm" },
        terms: { label: "Data used under Last.fm’s API terms", url: "https://www.last.fm/api/tos" },
    },
};
