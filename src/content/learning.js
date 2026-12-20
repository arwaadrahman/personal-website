// Independent learning, kept separate from university coursework. This file says
// what is being studied; progress.js says what has actually been done.
//
// Entry fields:
//   required: id (slug), title, statusType ("completed" | "in-progress" | "planned")
//   optional: provider, url (https://), urlLabel, summary, focus, target, period,
//             courses [{ id, title, url, modules [{ id, title }] }],
//             topics [{ id, title }], problemTarget (number of problems)
//
// Record a status only once it is true. Certificates are not tracked.

// Course and module titles as published on Coursera.
const mlCourses = [
    {
        id: "supervised",
        title: "Supervised Machine Learning: Regression and Classification",
        url: "https://www.coursera.org/learn/machine-learning",
        modules: [
            { id: "supervised-1", title: "Introduction to Machine Learning" },
            { id: "supervised-2", title: "Regression with multiple input variables" },
            { id: "supervised-3", title: "Classification" },
        ],
    },
    {
        id: "advanced",
        title: "Advanced Learning Algorithms",
        url: "https://www.coursera.org/learn/advanced-learning-algorithms",
        modules: [
            { id: "advanced-1", title: "Neural Networks" },
            { id: "advanced-2", title: "Neural network training" },
            { id: "advanced-3", title: "Advice for applying machine learning" },
            { id: "advanced-4", title: "Decision trees" },
        ],
    },
    {
        id: "unsupervised",
        title: "Unsupervised Learning, Recommenders, Reinforcement Learning",
        url: "https://www.coursera.org/learn/unsupervised-learning-recommenders-reinforcement-learning",
        modules: [
            { id: "unsupervised-1", title: "Unsupervised learning" },
            { id: "unsupervised-2", title: "Recommender systems" },
            { id: "unsupervised-3", title: "Reinforcement learning" },
        ],
    },
];

export const independentLearning = [
    {
        id: "machine-learning-specialization",
        title: "Machine Learning Specialization",
        statusType: "in-progress",
        period: "Winter break 2026",
        provider: "Andrew Ng · DeepLearning.AI and Stanford Online, on Coursera",
        url: "https://www.coursera.org/specializations/machine-learning-introduction",
        urlLabel: "Official specialization",
        focus: "Supervised regression and classification first",
        courses: mlCourses,
    },
    {
        id: "python-problem-solving",
        title: "Python algorithmic problem-solving",
        statusType: "in-progress",
        period: "Winter break 2026",
        summary: "Structured LeetCode practice to build problem-solving habits in Python.",
        target: "25 practice problems over winter break",
        problemTarget: 25,
        topics: [
            { id: "arrays-hashing", title: "Arrays and hashing" },
            { id: "two-pointers", title: "Two pointers" },
            { id: "sliding-window", title: "Sliding window" },
            { id: "stacks", title: "Stacks" },
            { id: "binary-search", title: "Binary search" },
            { id: "linked-lists", title: "Linked lists" },
        ],
    },
];
