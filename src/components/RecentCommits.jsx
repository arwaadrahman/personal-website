import { recentCommits, syncSources } from "../content";
import SyncedFeed from "./SyncedFeed";

function renderDay(day) {
    return (
        <>
            <a href={day.url} target="_blank" rel="noreferrer">
                {day.repo.split("/")[1]}
            </a>
            <span className="syncedDetail">
                <time dateTime={day.date}>{day.date}</time> · {day.commits}{" "}
                {day.commits === 1 ? "commit" : "commits"} · latest <code>{day.sha}</code>
            </span>
        </>
    );
}

function RecentCommits() {
    return (
        <SyncedFeed
            id="recent-development"
            title="Recent public development"
            feed={recentCommits}
            emptyText="No recent public commits."
            itemKey={(day) => `${day.repo} ${day.date}`}
            renderItem={renderDay}
            source={{ label: "GitHub profile", url: `https://github.com/${syncSources.github.username}` }}
        />
    );
}

export default RecentCommits;
