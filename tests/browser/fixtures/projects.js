// Test-only project list: the real records plus one that fills every optional
// field. It is never part of the production build.

import { projects as realProjects } from "../../../src/content/projects.js";

export const fixtureProject = {
    slug: "fixture",
    title: "Fixture Project",
    shortTitle: "Fixture",
    statusType: "completed",
    summary: "A record used only by the browser tests.",
    details: "It exercises every optional project field.",
    tools: ["Test"],
    features: { implemented: ["Built thing"], planned: ["Later thing"] },
    links: [
        { label: "External", url: "https://example.com/" },
        { label: "About", url: "/about" },
    ],
    media: [
        {
            src: "/about/arwaad-profile.jpg",
            alt: "Fixture shot",
            width: 436,
            height: 471,
            caption: "Caption",
        },
    ],
    caseStudy: [
        { heading: "Problem", paragraphs: ["<img src=x onerror=alert(1)>"], bullets: ["One"] },
    ],
    journal: [{ date: "2026-01-02", title: "First entry", paragraphs: ["Did work."] }],
};

export const projects = [...realProjects, fixtureProject];
