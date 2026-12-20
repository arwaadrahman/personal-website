import LearningDetail from "../components/LearningDetail";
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

                <p className="pageLead">
                    Independent study, kept separate from my university coursework. An entry
                    marked in progress has been started, not finished.
                </p>
            </section>

            <div className="learningGrid">
                {learning.map((entry) => (
                    <article className="pagePanel learningCard" key={entry.id}>
                        <span className={`learningStatus learning-${entry.statusType}`}>
                            {entry.status}
                        </span>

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
                            <a className="pageButton" href={entry.url} target="_blank" rel="noreferrer">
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
