// Browser-test support with no extra dependencies: builds the site, serves it on
// 127.0.0.1 and drives a headless Chrome over the DevTools Protocol.

import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const TIMEOUT = 15000;

const CHROME_PATHS = {
    darwin: ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"],
    linux: ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"],
    win32: [
        "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
        "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    ],
};

const TYPES = {
    ".html": "text/html",
    ".js": "text/javascript",
    ".css": "text/css",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".svg": "image/svg+xml",
    ".pdf": "application/pdf",
    ".xml": "application/xml",
    ".txt": "text/plain",
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function withTimeout(promise, what) {
    let timer;
    const limit = new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(`timed out: ${what}`)), TIMEOUT);
    });

    return Promise.race([promise, limit]).finally(() => clearTimeout(timer));
}

// Swaps in the fixture projects and synced feeds for the content layer only.
function fixtureContent() {
    return {
        name: "test-fixture-content",
        enforce: "pre",
        resolveId(source, importer) {
            if (!importer?.endsWith("/src/content/index.js")) return null;

            const swapped = {
                "./projects.js": "projects.js",
                "../synced/letterboxd.json": "letterboxd.json",
                "../synced/github.json": "github.json",
                "../synced/favorites.json": "favorites.json",
            }[source];

            return swapped ? path.join(ROOT, "tests/browser/fixtures", swapped) : null;
        },
    };
}

// Serves files, then applies the rewrites in vercel.json. This imitates Vercel's
// routing; it is not Vercel.
async function serve(dist, api) {
    const { rewrites } = JSON.parse(fs.readFileSync(path.join(ROOT, "vercel.json"), "utf8"));

    const fileFor = (urlPath) => {
        const full = path.join(dist, urlPath);
        const inside = full.startsWith(dist + path.sep);

        return inside && fs.existsSync(full) && fs.statSync(full).isFile() ? full : null;
    };

    const server = http.createServer((request, response) => {
        const urlPath = decodeURIComponent(request.url.split("?")[0]);

        // Stands in for the server function; tests set api.reply. Without one the
        // path falls through to the rewrite, as it does under the dev server.
        if (urlPath === "/api/spotify-top-artists" && api.reply !== undefined) {
            response.writeHead(200, { "content-type": "application/json" });
            response.end(JSON.stringify(api.reply));
            return;
        }
        const rewrite = rewrites.find((rule) => new RegExp(`^${rule.source}$`).test(urlPath));
        const file =
            fileFor(urlPath === "/" ? "/index.html" : urlPath) ??
            (rewrite && fileFor(rewrite.destination));

        if (!file) {
            response.writeHead(404, { "content-type": "text/plain" });
            response.end("404 NOT_FOUND");
            return;
        }

        response.writeHead(200, {
            "content-type": TYPES[path.extname(file)] ?? "application/octet-stream",
        });
        fs.createReadStream(file).pipe(response);
    });

    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));

    return server;
}

async function launchChrome(profileDir) {
    const executable =
        process.env.CHROME_PATH ?? CHROME_PATHS[process.platform]?.find((p) => fs.existsSync(p));

    if (!executable) {
        throw new Error("Chrome not found. Set CHROME_PATH to a Chrome or Chromium executable.");
    }

    const chrome = spawn(
        executable,
        [
            "--headless=new",
            "--remote-debugging-port=0",
            `--user-data-dir=${profileDir}`,
            "--no-first-run",
            "--no-default-browser-check",
            "--disable-background-networking",
            "--disable-gpu",
            // Tests must not reach the internet.
            "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1",
            "about:blank",
        ],
        { stdio: "ignore" }
    );

    // Chrome writes the port it picked into its profile directory.
    const portFile = path.join(profileDir, "DevToolsActivePort");

    for (let attempt = 0; attempt < 100; attempt++) {
        if (fs.existsSync(portFile)) {
            const port = Number(fs.readFileSync(portFile, "utf8").split("\n")[0]);
            if (port) return { chrome, port };
        }
        await sleep(100);
    }

    chrome.kill();
    throw new Error("Chrome did not start");
}

async function connect(port) {
    const created = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" });
    const { webSocketDebuggerUrl } = await created.json();
    const socket = new WebSocket(webSocketDebuggerUrl);

    await new Promise((resolve, reject) => {
        socket.onopen = resolve;
        socket.onerror = reject;
    });

    let nextId = 0;
    const pending = new Map();
    const listeners = new Set();

    socket.onmessage = (event) => {
        const message = JSON.parse(event.data);

        if (pending.has(message.id)) {
            const { resolve, reject } = pending.get(message.id);
            pending.delete(message.id);
            if (message.error) reject(new Error(JSON.stringify(message.error)));
            else resolve(message.result);
        } else {
            listeners.forEach((listener) => listener(message));
        }
    };

    const send = (method, params = {}) =>
        withTimeout(
            new Promise((resolve, reject) => {
                const id = ++nextId;
                pending.set(id, { resolve, reject });
                socket.send(JSON.stringify({ id, method, params }));
            }),
            method
        );

    const nextEvent = (method) =>
        withTimeout(
            new Promise((resolve) => {
                const listener = (message) => {
                    if (message.method !== method) return;
                    listeners.delete(listener);
                    resolve(message);
                };
                listeners.add(listener);
            }),
            method
        );

    return { socket, send, nextEvent };
}

function createPage({ send, nextEvent }, origin) {
    const media = { "prefers-color-scheme": "light", "prefers-reduced-motion": "no-preference" };

    async function evaluate(expression) {
        const { result, exceptionDetails } = await send("Runtime.evaluate", {
            expression,
            returnByValue: true,
            awaitPromise: true,
        });

        if (exceptionDetails) throw new Error(JSON.stringify(exceptionDetails));

        return result.value;
    }

    async function navigate(method, params) {
        const loaded = nextEvent("Page.loadEventFired");
        await send(method, params);
        await loaded;
        await sleep(150);
    }

    const page = {
        send,
        sleep,
        eval: evaluate,
        goto: (urlPath) => navigate("Page.navigate", { url: origin + urlPath }),
        reload: () => navigate("Page.reload"),

        // Waits for a condition instead of guessing how long it takes.
        async until(expression, what = expression) {
            for (let attempt = 0; attempt < 100; attempt++) {
                if (await evaluate(expression)) return;
                await sleep(50);
            }
            throw new Error(`never became true: ${what}`);
        },

        async emulate(changes) {
            Object.assign(media, changes);
            await send("Emulation.setEmulatedMedia", {
                features: Object.entries(media).map(([name, value]) => ({ name, value })),
            });
            await sleep(100);
        },

        async desktop(width = 1440, height = 900) {
            await send("Emulation.setTouchEmulationEnabled", { enabled: false });
            await send("Emulation.setDeviceMetricsOverride", {
                width,
                height,
                deviceScaleFactor: 1,
                mobile: false,
            });
        },

        async touch(width, height) {
            await send("Emulation.setDeviceMetricsOverride", {
                width,
                height,
                deviceScaleFactor: 1,
                mobile: true,
            });
            await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
        },

        async key(name, { shift = false, wait = 60 } = {}) {
            const base = {
                key: name,
                code: name,
                windowsVirtualKeyCode: { Tab: 9, Enter: 13, Escape: 27 }[name],
                modifiers: shift ? 8 : 0,
            };

            await send("Input.dispatchKeyEvent", {
                ...base,
                ...(name === "Enter" ? { type: "keyDown", text: "\r" } : { type: "rawKeyDown" }),
            });
            await send("Input.dispatchKeyEvent", { type: "keyUp", ...base });
            await sleep(wait);
        },

        center: (selector) =>
            evaluate(`(() => {
                const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();
                return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
            })()`),

        move: (x, y) => send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y }),

        async click({ x, y }) {
            for (const type of ["mousePressed", "mouseReleased"]) {
                await send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 });
            }
        },

        async tap({ x, y }) {
            await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
            await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        },

        // Visible to a person, not merely present in the DOM.
        visible: (selector) =>
            evaluate(`(() => {
                const el = document.querySelector(${JSON.stringify(selector)});
                return (${IS_VISIBLE})(el);
            })()`),
    };

    return page;
}

export const IS_VISIBLE = `(el) => {
    if (!el) return false;
    let opacity = 1;
    for (let node = el; node; node = node.parentElement) {
        const style = getComputedStyle(node);
        if (style.display === "none" || style.visibility === "hidden" || style.maxHeight === "0px") return false;
        opacity *= Number(style.opacity);
    }
    const r = el.getBoundingClientRect();
    return opacity > 0.9 && r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
}`;

// Build, serve and open a page. Call close() when the test file is done.
export async function startSite({ fixture = false } = {}) {
    const api = {};
    const work = fs.mkdtempSync(path.join(os.tmpdir(), "site-test-"));
    const dist = path.join(work, "dist");
    let server;
    let browser;
    let connection;

    async function close() {
        connection?.socket.close();
        server?.closeAllConnections();
        server?.close();

        if (browser && browser.chrome.exitCode === null) {
            const exited = new Promise((resolve) => browser.chrome.once("exit", resolve));
            browser.chrome.kill();
            await exited;
        }

        fs.rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    }

    try {
        await build({
            root: ROOT,
            logLevel: "error",
            plugins: fixture ? [fixtureContent()] : [],
            build: { outDir: dist, emptyOutDir: true },
        });
        server = await serve(dist, api);
        browser = await launchChrome(path.join(work, "profile"));
        connection = await connect(browser.port);

        const origin = `http://127.0.0.1:${server.address().port}`;
        const page = createPage(connection, origin);

        await page.send("Page.enable");
        await page.send("Runtime.enable");
        // A background tab may delay rendering work and media-query events.
        await page.send("Page.bringToFront");
        await page.desktop();
        await page.emulate({});

        return { page, origin, close, api };
    } catch (error) {
        await close();
        throw error;
    }
}
