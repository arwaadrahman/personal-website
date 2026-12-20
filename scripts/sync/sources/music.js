// The monthly top-artists snapshot, whichever provider supplies it.

import { itemErrors } from "../../../src/content/syncedSchema.js";
import { SyncError } from "../framework.js";
import { lastfm } from "./lastfm.js";

const PROVIDERS = { lastfm };

export const music = {
    name: "music",
    monthly: true,

    configured: (env, config) => PROVIDERS[config.provider].configured(env),

    // Writing to this public repository is publication, which needs approval first.
    blocked: (config) => (config.writtenApproval ? null : "awaiting written approval"),

    async collect({ config, fetchImpl, env = process.env }) {
        const artists = await PROVIDERS[config.provider].topArtists({ limit: config.limit, env, fetchImpl });
        const valid = artists
            .map(({ name, url }) => ({ rank: 1, name, url }))
            .filter((artist) => !itemErrors("music", artist, config).length)
            .slice(0, config.limit)
            .map((artist, index) => ({ ...artist, rank: index + 1 }));

        if (artists.length && !valid.length) throw new SyncError("no artist passed validation");

        const skipped = Math.min(artists.length, config.limit) - valid.length;
        return { items: valid, warnings: skipped > 0 ? [`${skipped} artists failed validation`] : [] };
    },
};
