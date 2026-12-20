// Owner-approved profile text. Everything here is public: it ships in the
// JavaScript bundle. Do not add anything you would not print on the page.

export const profile = {
    name: "Arwaad Rahman",
    photo: { src: "/about/arwaad-profile.jpg", alt: "Arwaad Rahman", width: 436, height: 471 },
    intro: "I have been admitted to Informatics at the University of Washington, and I study public policy alongside it. I am interested in using software, data, and thoughtful design to build tools that make real-world questions easier to understand.",
    rotationIntro: "A rotating snapshot of what I am reading, listening to, watching, playing, building, and thinking about.",
    snapshot: [
        {
            id: "academic-direction",
            label: "Academic direction",
            headline: "Informatics and Public Policy",
            body: "I am building a foundation across programming, data, systems, public-interest technology, and policy analysis.",
        },
        {
            id: "career-interests",
            label: "Career interests",
            headline: "Data, ML, and policy technology",
            body: "I am interested in data, machine learning, software, and public-interest technology roles where technical work connects to real-world decisions.",
        },
        {
            id: "currently-building",
            label: "Currently building",
            // Headline and body come from the project marked currentFocus.
            currentFocus: true,
        },
        {
            id: "currently-learning",
            label: "Learning next",
            headline: "Machine learning and Python problem-solving",
            body: "Over winter break I plan to start supervised learning and work through structured practice problems, building toward analytics and machine learning work.",
        },
    ],
    more: "Outside of coursework and projects, I am into sports, games, TV, design, photography, and reading. I like building things that feel useful, personal, and visually intentional.",
    contact: {
        email: "arwaadar@gmail.com",
        github: "https://github.com/arwaadrahman",
        linkedin: "https://www.linkedin.com/in/arwaad/",
        resume: "/Arwaad_Rahman_Resume.pdf",
    },
};
