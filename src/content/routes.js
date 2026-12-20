// The public route inventory. The router and sitemap.xml are both built from it.

export const SITE_URL = "https://arwaadrahman.com";

export const staticRoutes = [
    { path: "/", priority: "1.0" },
    { path: "/projects", priority: "0.9" },
    { path: "/about", priority: "0.9" },
    { path: "/coursework", priority: "0.8" },
    { path: "/learning", priority: "0.7" },
];

export function projectPath(slug) {
    return `/projects/${slug}`;
}

export function publicRoutes(projects) {
    return [
        ...staticRoutes,
        ...projects.map((project) => ({ path: projectPath(project.slug), priority: "0.8" })),
    ];
}
