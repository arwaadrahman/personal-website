// Project records. Validated by scripts/validate-content.js; unknown fields are
// rejected, so a typo cannot silently drop content.
//
// Required: slug, title, shortTitle, statusType (see statuses.js), summary,
//           details, tools
// Optional:
//   featured    true on exactly one project (the homepage tile)
//   tileTags    short tag list for the homepage tile; defaults to the first 4 tools
//   features    { implemented: [string], planned: [string] }
//               "implemented" means it works today. Never list intentions there.
//   links       [{ label, url }]            url: https:// or an in-site path
//   media       [{ src, alt, width, height, caption? }]   src: file in public/
//   caseStudy   [{ heading, paragraphs: [string], bullets?: [string] }]
//   journal     [{ date: "YYYY-MM-DD", title, paragraphs: [string] }]

export const projects = [
    {
        slug: "policy-analysis",
        title: "Policy Analysis",
        shortTitle: "Policy Analysis",
        statusType: "in-progress",
        featured: true,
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
