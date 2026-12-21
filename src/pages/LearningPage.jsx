import LearningDetail from "../components/LearningDetail";
import { StatusTag } from "../components/Tag";
import { learning } from "../content";

const DETAILS = [
    { key: "period", label: "When" },
    { key: "focus", label: "Focus" },
    { key: "target", label: "Target" },
];

function LearningPage() {
    return (
        <main className="contentPage">
            <section className="pagePanel">
                <p className="eyebrow">Learning</p>

                <h1>Learning</h1>
            </section>

            <div className="learningGrid">
                {learning.map((entry) => (
                    <article className="pagePanel learningCard" key={entry.id}>
                        <StatusTag statusType={entry.statusType}>{entry.status}</StatusTag>

                        <h2>{entry.title}</h2>

                        {entry.provider && <p className="learningProvider">{entry.provider}</p>}
                        {entry.summary && <p>{entry.summary}</p>}

                        <dl>
                            {DETAILS.filter(({ key }) => entry[key]).map(({ key, label }) => (
                                <div key={key}>
                                    <dt>{label}</dt>
                                    <dd>{entry[key]}</dd>
                                </div>
                            ))}
                        </dl>

                        {entry.progress && (
                            <p className="learningProgress">
                                {entry.progress}
                                {entry.solved > 0 && (
                                    <progress
                                        max={entry.problemTarget}
                                        value={entry.solved}
                                        aria-label={entry.progress}
                                    />
                                )}
                            </p>
                        )}

                        <LearningDetail goal={entry} />

                        {entry.url && (
                            <a className="pageButton learningCourseButton" href={entry.url} target="_blank" rel="noreferrer">
                                {entry.urlLabel ?? "Course page"}
                            </a>
                        )}
                    </article>
                ))}
            </div>
        </main>
    );
}

export default LearningPage;
