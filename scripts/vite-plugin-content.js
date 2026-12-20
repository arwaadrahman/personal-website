// Build step: refuse to build invalid content, then emit sitemap.xml from the
// same route inventory the router uses.

import { publicRoutes } from "../src/content/routes.js";
import { buildSitemap } from "./sitemap.js";
import { content, validateContent } from "./validate-content.js";

export default function contentPlugin() {
    return {
        name: "site-content",
        apply: "build",
        buildStart() {
            const errors = validateContent(content);

            if (errors.length) {
                this.error(`Content validation failed:\n  ${errors.join("\n  ")}`);
            }
        },
        generateBundle() {
            this.emitFile({
                type: "asset",
                fileName: "sitemap.xml",
                source: buildSitemap(content.siteUrl, publicRoutes(content.projects)),
            });
        },
    };
}
