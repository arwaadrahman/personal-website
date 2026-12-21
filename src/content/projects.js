// Project records. Validated by scripts/validate-content.js; unknown fields are
// rejected, so a typo cannot silently drop content.
//
// Required: slug, title, shortTitle, statusType (see statuses.js), summary,
//           details, tools
// Optional:
//   featured    true on exactly one project (the flagship, shown on the homepage)
//   currentFocus true on exactly one project (drives "Currently building")
//   showcase    true for substantive projects, which get the larger treatment
//   inMenu      false keeps a project out of the Projects dropdown (it still has its
//               own page and appears on the Projects page)
//   stage       short maturity note, such as "Early stage"
//   architecture { summary, layers: [{ name, technology, responsibilities: [string],
//                 link? }], external?: [{ name, layer, detail }] }
//               "link" labels the connection to the next layer down.
//   milestones  [{ date: "YYYY-MM-DD", title, summary }]
//   tileTags    short tag list for the homepage tile; defaults to the first 4 tools
//   features    { implemented: [string], planned: [string] }
//               "implemented" means it works today. Never list intentions there.
//   links       [{ label, url }]            url: https:// or an in-site path
//   media       [{ src, alt, width, height, caption? }]   src: file in public/
//   caseStudy   [{ heading, paragraphs: [string], bullets?: [string],
//                  items?: [{ title, text }] }]
//   journal     [{ date: "YYYY-MM-DD", title, paragraphs: [string] }]

export const projects = [
    {
        slug: "ion-os",
        title: "Ion OS",
        shortTitle: "Ion OS",
        statusType: "in-progress",
        featured: true,
        showcase: true,
        summary:
            "A local-first personal operating system for macOS, designed to reduce administrative overhead while preserving privacy and user control.",
        details:
            "Ion OS keeps areas, goals, projects, tasks and calendar events in one desktop app whose data lives on the Mac. Cloud services are integrations, not the primary datastore.",
        tools: ["Tauri 2", "Rust", "React", "TypeScript", "Python", "FastAPI", "SQLite", "SQLAlchemy", "Three.js"],
        tileTags: ["macOS", "Local-first", "Rust", "Python"],
        features: {
            implemented: [
                "Local organizer for areas, goals, projects, milestones and tasks, with Trash recovery and a short change history",
                "Today planning that persists between sessions, with deadline and attention context",
                "Native macOS runtime with a menu-bar presence, quick task capture and a single running instance",
                "A ⌘K command palette that searches destinations and organizer records locally",
                "Ion Core, a read-only 3D view of how organizer records relate",
                "Google Calendar events from multiple accounts, synced to the Mac and readable offline",
                "Day, 3 Day, Week, Next 7 Days and Month calendar views, with free gaps shown in Today",
            ],
            planned: [
                "AI assistance whose proposed changes apply only after approval",
                "Task scheduling, focus sessions, and daily and weekly reviews",
                "Local Markdown knowledge notes and search over them",
                "A mobile companion after version 1, pending a separate security review",
            ],
        },
        architecture: {
            summary:
                "A React interface, a Rust core, a Python service that owns the data rules, and SQLite on the Mac.",
            layers: [
                {
                    name: "Interface",
                    technology: "React and TypeScript in a Tauri web view",
                    responsibilities: ["Workspaces, command palette and Ion Core"],
                    link: "Fixed Tauri commands",
                },
                {
                    name: "Native core",
                    technology: "Rust (Tauri 2)",
                    responsibilities: [
                        "Menu bar, windows and service lifecycle",
                        "Google Calendar sign-in and sync requests",
                    ],
                    link: "Local HTTP",
                },
                {
                    name: "Local service",
                    technology: "Python and FastAPI, packaged as a sidecar",
                    responsibilities: ["Validation, transactions and sync reconciliation"],
                    link: "SQLAlchemy Core with Alembic migrations",
                },
                {
                    name: "Data on the Mac",
                    technology: "SQLite",
                    responsibilities: ["Canonical organizer records", "Cached calendar events"],
                },
            ],
            external: [
                { name: "Google Calendar", layer: "Native core", detail: "HTTPS, event sync" },
            ],
        },
        caseStudy: [
            {
                heading: "Overview",
                paragraphs: [
                    "Ion is for someone who wants less administrative overhead without surrendering control. It captures, connects, plans and reviews life information, and treats direct human actions as authoritative.",
                    "It is under active development and runs as a local build on macOS. It is not signed, notarized or distributed, so it is not a released product.",
                ],
            },
            {
                heading: "Technical challenges",
                paragraphs: [],
                items: [
                    {
                        title: "Syncing without losing local data",
                        text: "Each calendar syncs incrementally. When Google invalidates that sync state, Ion runs a full sync and keeps the fields it owns, such as categories. Cached events stay readable offline.",
                    },
                    {
                        title: "Getting recurrence and time zones right",
                        text: "A recurring event is stored as a master plus its exceptions, and occurrences are derived for the visible range. All-day events stay date-only and timed events keep their time zone.",
                    },
                    {
                        title: "Never misreporting a saved change",
                        text: "Once the service confirms a change, a failed screen refresh cannot relabel it as failed or cause it to be applied twice.",
                    },
                    {
                        title: "Rejecting a first attempt",
                        text: "The first implementation of calendar writing failed acceptance testing. It was withdrawn and restarted from the accepted read-only baseline instead of being patched.",
                    },
                ],
            },
        ],
    },
    {
        slug: "roome",
        title: "RooMe",
        shortTitle: "RooMe",
        statusType: "in-progress",
        stage: "Early stage",
        currentFocus: true,
        showcase: true,
        summary: "A household management app built around the needs of people living with roommates.",
        details:
            "RooMe is my current development focus. It is at an early stage, so the features listed here are what I plan to build, not what works today.",
        tools: ["Expo", "React Native", "TypeScript"],
        features: {
            planned: [
                "Shared expenses",
                "Chores",
                "Scheduling",
                "Meals",
                "Groceries",
                "Household inventory",
            ],
        },
        caseStudy: [
            {
                heading: "Overview",
                paragraphs: [
                    "Living with roommates means sharing costs, chores, food and time. RooMe is meant to bring that coordination into one place.",
                ],
            },
            {
                heading: "Where it stands",
                paragraphs: [
                    "Initial development uses Expo, React Native and TypeScript. Screenshots and implementation notes will follow once there is something real to show.",
                ],
            },
        ],
    },
    {
        slug: "personal-website",
        title: "Personal Website",
        shortTitle: "Website",
        statusType: "in-progress",
        showcase: true,
        inMenu: false,
        summary:
            "This site: an evolving software, design and automation project that presents my work and interests.",
        details:
            "A React and Vite site built as a dashboard, with content kept in structured records that are checked every time it builds.",
        tools: ["React", "JavaScript", "Vite", "React Router", "CSS", "Node test runner", "Vercel"],
        links: [{ label: "Source code on GitHub", url: "https://github.com/arwaadrahman/personal-website" }],
        features: {
            implemented: [
                "Structured content records that the pages read from",
                "Build-time validation that stops the build on invalid content",
                "A sitemap generated from the same route list as the router",
                "Keyboard and touch access, visible focus, reduced-motion support and improved contrast",
                "Light and dark themes that remember the visitor's choice",
                "Unit and browser regression tests",
                "Deployment on Vercel, with preview builds from a development branch",
                "Automated collection of my TV favorites into private drafts, published only after I review them",
            ],
            planned: [
                "Scheduled collection, switched on only when I choose; nothing is published without my approval",
                "AI-assisted publishing, where drafts go live only after my approval",
            ],
        },
        caseStudy: [
            {
                heading: "Overview",
                paragraphs: [
                    "The site started as a portfolio and is becoming a small system: one place for work, coursework, learning and current interests, without the pages contradicting each other.",
                ],
            },
            {
                heading: "Technical challenges",
                paragraphs: [],
                items: [
                    {
                        title: "One source of truth",
                        text: "Project names, statuses and the current focus are written once as records. Pages, navigation and the sitemap all derive from them.",
                    },
                    {
                        title: "Catching mistakes before they ship",
                        text: "The validator rejects unknown fields, duplicate slugs, broken references and obvious secrets. It is a safety net, not a security boundary.",
                    },
                    {
                        title: "Accessibility without flattening the design",
                        text: "Hover effects are part of the design, so the same content had to be reachable by keyboard and shown outright on touch screens.",
                    },
                ],
            },
            {
                heading: "Deployment workflow",
                paragraphs: [
                    "Work happens on a development branch. Vercel builds a preview from each push, and production changes only through a deliberate merge.",
                ],
            },
        ],
        milestones: [
            { date: "2026-08-11", title: "First version", summary: "Initial portfolio and dashboard layout." },
            { date: "2026-08-26", title: "Presentation polish", summary: "Page metadata and accessibility improvements." },
            {
                date: "2026-12-19",
                title: "Content architecture and tests",
                summary: "Structured records, validation, accessibility work and a regression suite.",
            },
        ],
    },
    {
        slug: "policy-analysis",
        title: "Policy Analysis",
        shortTitle: "Policy Analysis",
        statusType: "in-progress",
        summary:
            "A public policy analysis project using data, visualization, and eventually machine learning to explore civic questions.",
        details:
            "This project will focus on using public datasets to investigate a policy question, communicate insights clearly, and eventually incorporate a simple predictive model. It is meant to connect data analysis, public policy, visualization, and technical storytelling.",
        tools: ["Python", "Pandas", "Visualization", "Policy", "Machine Learning"],
        tileTags: ["Python", "Data", "Policy", "Visualization"],
    },
    {
        slug: "sports-analytics",
        title: "Sports Analytics Project",
        shortTitle: "Sports Analytics",
        statusType: "planned",
        summary:
            "An analytics project using sports data to compare players, identify trends, and communicate insights clearly.",
        details:
            "This project will use basketball or soccer data to practice statistics, visualization, and eventually prediction. It connects technical skills with a topic I genuinely enjoy.",
        tools: ["Python", "Statistics", "Sports Data", "Charts"],
    },
    {
        slug: "solitaire",
        title: "Solitaire Card Game",
        shortTitle: "Solitaire",
        statusType: "planned",
        summary:
            "An interactive card game focused on React state, game rules, user interaction, and clean front-end design.",
        details:
            "This project will help me practice JavaScript and React logic by building a playable game. It will focus on state management, click or drag interactions, game rules, and visual polish.",
        tools: ["React", "JavaScript", "Game Logic", "UI"],
    },
    {
        slug: "history-timeline",
        title: "History Timeline Website",
        shortTitle: "History Timeline",
        statusType: "in-progress",
        summary:
            "A visual timeline project connecting coursework, historical events, and interactive storytelling.",
        details:
            "This project turns history and humanities interests into an interactive website. It is focused on front-end layout, structured information, research presentation, and visual storytelling.",
        tools: ["React", "Coursework", "Timeline", "Storytelling", "UI"],
    },
];
