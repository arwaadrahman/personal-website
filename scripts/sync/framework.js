// Shared synchronization steps: fetch with limits, validate, and replace a file
// only when its items actually changed. A failure leaves the old file alone.

import fs from "node:fs";
import path from "node:path";

import { feedErrors, SCHEMA_VERSION } from "../../src/content/syncedSchema.js";

export class SyncError extends Error {}

export async function fetchText(
    url,
    {
        fetchImpl = fetch,
        timeoutMs = 15_000,
        maxBytes = 2_000_000,
        accept = "*/*",
        allowNotFound = false,
        readStatuses = [],
        method = "GET",
        headers = {},
        body: payload,
    } = {}
) {
    let response;
    let body;

    try {
        response = await fetchImpl(url, {
            method,
            body: payload,
            headers: { accept, "user-agent": "portfolio-sync", ...headers },
            redirect: "error",
            signal: AbortSignal.timeout(timeoutMs),
        });

        if (response.status === 404 && allowNotFound) return null;

        const limited =
            response.status === 429 ||
            (response.status === 403 && response.headers.get("x-ratelimit-remaining") === "0");

        if (limited) throw new SyncError("rate limited; try again later");
        if (!response.ok && !readStatuses.includes(response.status)) throw new SyncError(`HTTP ${response.status}`);

        const chunks = [];
        let size = 0;

        for await (const chunk of response.body) {
            size += chunk.length;
            if (size > maxBytes) throw new SyncError("response is too large");
            chunks.push(chunk);
        }

        body = Buffer.concat(chunks).toString("utf8");
    } catch (error) {
        if (error instanceof SyncError) throw error;
        throw new SyncError(error.name === "TimeoutError" ? "timed out" : "request failed");
    }

    return body;
}

function readFeed(file, source, config) {
    try {
        const feed = JSON.parse(fs.readFileSync(file, "utf8"));
        return feedErrors(source, feed, config).length ? null : feed;
    } catch {
        return null;
    }
}

// `source` is { name, configured?(env), collect({ config, fetchImpl, now, env }) }
// where collect resolves to { items, warnings?, mayEmpty? }. Never throws.
export async function runSource(
    source,
    { dir, config, fetchImpl, env = process.env, now = new Date(), dryRun = false, allowEmpty = false }
) {
    const file = path.join(dir, `${source.name}.json`);
    const result = { source: source.name, warnings: [] };

    // A source that was never set up is not a failure.
    if (source.configured && !source.configured(env, config)) return { ...result, status: "not configured" };

    // A source may forbid writing while still allowing a dry run.
    const blocked = !dryRun && source.blocked?.(config);
    if (blocked) return { ...result, status: blocked };

    try {
        const previous = readFeed(file, source.name, config);
        // A monthly source is left alone, unasked, once it has this month's records.
        const month = (value) => new Date(value).toISOString().slice(0, 7);
        if (source.monthly && previous?.items.length && month(previous.updatedAt) === month(now)) {
            return { ...result, status: "not due", count: previous.items.length };
        }

        const { items, warnings = [], mayEmpty = false } = await source.collect({ config, fetchImpl, now, env });
        result.warnings = warnings;
        result.count = items.length;

        // A new month restamps a monthly source even if the ranking is the same,
        // because the date is part of what it says. An empty answer with nothing to
        // replace is not written, so the source stays due.
        const same = JSON.stringify(previous?.items ?? []) === JSON.stringify(items);
        if (source.monthly ? same && !items.length : same && previous?.updatedAt) {
            return { ...result, status: "unchanged" };
        }

        // An empty answer is more likely a broken source than a cleared account.
        if (!items.length && previous?.items.length && !mayEmpty && !allowEmpty) {
            throw new SyncError("returned nothing; keeping the earlier records (--allow-empty overrides)");
        }

        const feed = {
            source: source.name,
            schemaVersion: SCHEMA_VERSION,
            updatedAt: now.toISOString(),
            items,
        };
        const errors = feedErrors(source.name, feed, config);
        if (errors.length) throw new SyncError(`failed validation: ${errors.join("; ")}`);

        if (!dryRun) {
            fs.writeFileSync(`${file}.tmp`, `${JSON.stringify(feed, null, 4)}\n`);
            fs.renameSync(`${file}.tmp`, file);
        }

        return { ...result, status: dryRun ? "would update" : "updated" };
    } catch (error) {
        const reason = error instanceof SyncError ? error.message : "unexpected error";
        return { ...result, status: "failed", error: reason };
    }
}
