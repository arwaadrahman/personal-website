// What may be synchronized from where. Curated: the sync job reads this and never
// writes it. Everything must be public without signing in.

export const syncSources = {
    letterboxd: { username: "arwhutt" },
    github: {
        username: "arwaadrahman",
        // Add a repository here only if every commit subject in it may be shown.
        repositories: ["arwaadrahman/personal-website"],
    },
};
