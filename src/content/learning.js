// Independent learning, kept separate from university coursework.
//
// Entry fields:
//   required: id (slug), title, statusType ("completed" | "in-progress" | "planned")
//   optional: provider, url (https://), summary, focus, target, period
//
// Record a status only once it is true. No percentages or certificates are tracked.

export const independentLearning = [
    {
        id: "machine-learning-specialization",
        title: "Machine Learning Specialization",
        statusType: "in-progress",
        period: "Winter break 2026",
        provider: "Andrew Ng · DeepLearning.AI and Stanford Online, on Coursera",
        url: "https://www.coursera.org/specializations/machine-learning-introduction",
        focus: "Supervised regression and classification first",
    },
    {
        id: "python-problem-solving",
        title: "Python algorithmic problem-solving",
        statusType: "in-progress",
        period: "Winter break 2026",
        summary: "Structured LeetCode practice to build problem-solving habits in Python.",
        target: "25 practice problems over winter break",
    },
];
