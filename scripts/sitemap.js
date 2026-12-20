const escapeXml = (value) =>
    value.replace(/[<>&'"]/g, (character) => `&#${character.charCodeAt(0)};`);

export function buildSitemap(siteUrl, routes) {
    const entries = routes
        .map(
            ({ path, priority }) =>
                `  <url>\n    <loc>${escapeXml(siteUrl + path)}</loc>\n    <priority>${escapeXml(priority)}</priority>\n  </url>`
        )
        .join("\n\n");

    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}
