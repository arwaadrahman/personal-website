// Presentation only: which CSS classes each project statusType uses. A statusType
// without its own entry gets the neutral treatment rather than borrowing another's.
const STYLES = {
    "in-progress": { frame: "projectInProgress", label: "statusInProgressLabel" },
    planned: { frame: "projectPlanned", label: "statusPlannedLabel" },
};

const NEUTRAL = { frame: "projectNeutral", label: "statusNeutralLabel" };

export function projectStatusStyle(statusType) {
    return STYLES[statusType] ?? NEUTRAL;
}
