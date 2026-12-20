// Build step: refuse to build invalid content, then emit sitemap.xml from the
// same route inventory the router uses.

import { publicRoutes } from "../src/content/routes.js";
import { buildSitemap } from "./sitemap.js";
import { content, validateContent } from "./validate-content.js";

// `input` is replaceable so tests can prove that bad content stops the build.
export default function contentPlugin(input = content) {
    return {
        name: "site-content",
        apply: "build",
        buildStart() {
            const errors = validateContent(input);

            if (errors.length) {
                this.error(`Content validation failed:\n  ${errors.join("\n  ")}`);
            }
        },
        generateBundle() {
            this.emitFile({
                type: "asset",
                fileName: "sitemap.xml",
                source: buildSitemap(input.siteUrl, publicRoutes(input.projects)),
            });
        },
    };
}
