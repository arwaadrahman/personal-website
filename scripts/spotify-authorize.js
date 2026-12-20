// Run once by the owner, on their own machine, and again every six months:
//   node scripts/spotify-authorize.js
// Asks for the client ID and secret without echoing the secret, signs in through
// Spotify in the browser, and saves the refresh token to a private file outside
// this repository. Setup: docs/spotify-setup.md.

import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";
import { pathToFileURL } from "node:url";

export const SCOPE = "user-top-read";
export const PORT = 8888;
export const REDIRECT_URI = `http://127.0.0.1:${PORT}/callback`;
const TOKEN_FILE = path.join(os.homedir(), ".spotify-refresh-token");

export function authorizeUrl(clientId, state) {
    const query = new URLSearchParams({
        client_id: clientId,
        response_type: "code",
        redirect_uri: REDIRECT_URI,
        scope: SCOPE,
        state,
        show_dialog: "true",
    });

    return `https://accounts.spotify.com/authorize?${query}`;
}

// The state value must match, so no other page can complete the sign-in.
export function readCallback(requestUrl, state) {
    const url = new URL(requestUrl, REDIRECT_URI);

    if (url.pathname !== "/callback" || url.searchParams.get("state") !== state) return null;
    return { code: url.searchParams.get("code"), error: url.searchParams.get("error") };
}

export async function exchange({ code, clientId, clientSecret, fetchImpl = fetch }) {
    const response = await fetchImpl("https://accounts.spotify.com/api/token", {
        method: "POST",
        headers: { authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}` },
        body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: REDIRECT_URI }),
        signal: AbortSignal.timeout(15_000),
    });
    const body = await response.json().catch(() => ({}));

    if (!response.ok || !body.refresh_token) throw new Error(`Spotify refused the sign-in (HTTP ${response.status}).`);
    if (body.scope !== SCOPE) throw new Error("Spotify granted an unexpected set of permissions; nothing was saved.");
    return body.refresh_token;
}

function ask(question, { hidden = false } = {}) {
    const terminal = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });

    return new Promise((resolve) => {
        terminal.question(question, (answer) => {
            terminal.close();
            if (hidden) process.stdout.write("\n");
            resolve(answer.trim());
        });
        if (hidden) terminal._writeToOutput = () => {};
    });
}

async function main() {
    const clientId = process.env.SPOTIFY_CLIENT_ID || (await ask("Client ID: "));
    const clientSecret = process.env.SPOTIFY_CLIENT_SECRET || (await ask("Client secret (hidden): ", { hidden: true }));
    const state = crypto.randomBytes(16).toString("hex");

    const code = await new Promise((resolve, reject) => {
        const server = http.createServer((request, response) => {
            const result = readCallback(request.url, state);
            if (!result) {
                response.writeHead(404).end();
                return;
            }

            response.end("Done. Close this tab and return to the terminal.");
            server.close();
            server.closeAllConnections();
            if (result.code) resolve(result.code);
            else reject(new Error(`Sign-in was not approved (${result.error}).`));
        });

        server.on("error", reject);
        server.listen(PORT, "127.0.0.1", () => console.log(`\nOpen this address:\n\n${authorizeUrl(clientId, state)}\n`));
    });

    const token = await exchange({ code, clientId, clientSecret });
    fs.rmSync(TOKEN_FILE, { force: true });
    fs.writeFileSync(TOKEN_FILE, token, { mode: 0o600, flag: "wx" });
    console.log(`Refresh token saved to ${TOKEN_FILE}\nPaste it into Vercel, then delete the file.`);
    console.log(`It expires in 180 days, on about ${new Date(Date.now() + 180 * 86_400_000).toISOString().slice(0, 10)}.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    main().catch((error) => {
        console.error(error.message);
        process.exitCode = 1;
    });
}
