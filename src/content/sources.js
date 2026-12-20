// What may be synchronized from where. Curated: the sync job reads this and never
// writes it. Everything must be public without signing in.

export const syncSources = {
    letterboxd: { username: "arwhutt" },
    github: {
        username: "arwaadrahman",
        // Only dates, counts and hashes are published, never commit messages.
        repositories: ["arwaadrahman/personal-website"],
    },
};
