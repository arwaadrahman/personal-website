import { recentCommits, syncSources } from "../content";
import SyncedFeed from "./SyncedFeed";

function renderCommit(commit) {
    return (
        <>
            <a href={commit.url} target="_blank" rel="noreferrer">
                {commit.title}
            </a>
            <span className="syncedDetail">
                {commit.repo.split("/")[1]} · <time dateTime={commit.date}>{commit.date.slice(0, 10)}</time>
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
            itemKey={(commit) => `${commit.repo}@${commit.sha}`}
            renderItem={renderCommit}
            source={{ label: "GitHub profile", url: `https://github.com/${syncSources.github.username}` }}
        />
    );
}

export default RecentCommits;
