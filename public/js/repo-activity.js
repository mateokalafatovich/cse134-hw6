const API_BASE = 'https://api.github.com/repos/';
const FETCH_COUNT = 10;            // fetch once; `count` picks how many to show
const ALLOWED_COUNTS = [3, 5, 10];

class RepoActivity extends HTMLElement {
    constructor() {
        super();
        this._commits = null;      // last successful result
        this._loading = false;     // true while a request is in flight
    }

    static get observedAttributes() {
        return ['count'];
    }

    connectedCallback() {
        this.render();
        this.querySelector('.refresh').addEventListener('click', () => this.load());
        this.load();
    }

    attributeChangedCallback(name) {
        // Before connectedCallback there is nothing to update yet
        if (name === 'count' && this.querySelector('.commits')) {
            this.showCommits();
        }
    }

    get count() {
        const n = Number(this.getAttribute('count'));
        return ALLOWED_COUNTS.includes(n) ? n : 3;
    }

    render() {
        const repo = this.getAttribute('repo');
        this.replaceChildren();   // removes the no-JS fallback

        const list = document.createElement('ol');
        list.className = 'commits';

        const status = document.createElement('p');
        status.className = 'status';
        status.setAttribute('role', 'status');

        // Always visible, so keyboard focus never disappears with it. It doubles as
        // the retry control after a failure and as "check for new commits" otherwise.
        const refresh = document.createElement('button');
        refresh.type = 'button';
        refresh.className = 'refresh';
        refresh.textContent = 'Refresh';

        const more = document.createElement('p');
        const link = document.createElement('a');
        link.href = `https://github.com/${repo}/commits`;
        link.textContent = 'See the full history on GitHub';
        more.appendChild(link);

        this.append(list, status, refresh, more);
    }

    setStatus(message) {
        this.querySelector('.status').textContent = message;
    }

    async load() {
        // Prevent double requests. aria-disabled (not disabled) keeps keyboard
        // focus on the button while the request runs.
        if (this._loading) return;
        this._loading = true;

        const repo = this.getAttribute('repo');
        const list = this.querySelector('.commits');
        const refresh = this.querySelector('.refresh');

        refresh.setAttribute('aria-disabled', 'true');
        list.setAttribute('aria-busy', 'true');
        this.setStatus('Loading recent commits from GitHub…');

        try {
            const response = await fetch(`${API_BASE}${repo}/commits?per_page=${FETCH_COUNT}`);
            if (!response.ok) {
                throw new Error(`HTTP status ${response.status}`);
            }
            const data = await response.json();
            if (!Array.isArray(data)) {
                throw new Error('Expected a list of commits.');
            }

            this._commits = data
                .map((c) => ({
                    message: c?.commit?.message,
                    date: c?.commit?.author?.date,
                    url: RepoActivity.safeUrl(c?.html_url),
                }))
                .filter((c) => typeof c.message === 'string' && typeof c.date === 'string');

            this.showCommits();
        } catch (err) {
            // Failure: keep any commits already on screen and explain how to retry
            console.error('Could not load commits.', err);
            const shown = this._commits ? ' The list below may be out of date.' : '';
            this.setStatus(`Could not load recent commits from GitHub.${shown} Check your connection, then select "Refresh" to try again.`);
        } finally {
            // Runs after success or failure: re-enable the control so the visitor can retry
            this._loading = false;
            refresh.removeAttribute('aria-disabled');
            list.removeAttribute('aria-busy');
        }
    }

    showCommits() {
        if (!this._commits) return;
        const list = this.querySelector('.commits');
        list.replaceChildren();

        for (const commit of this._commits.slice(0, this.count)) {
            const item = document.createElement('li');

            const title = commit.message.split('\n')[0];   // first line only
            const text = commit.url ? document.createElement('a') : document.createElement('span');
            if (commit.url) text.href = commit.url;
            text.textContent = title;                       // never innerHTML

            const time = document.createElement('time');
            time.dateTime = commit.date;
            time.textContent = new Date(commit.date).toLocaleDateString('en-US', {
                year: 'numeric', month: 'short', day: 'numeric',
            });

            item.append(text, ' · ', time);
            list.appendChild(item);
        }

        const shown = Math.min(this.count, this._commits.length);
        this.setStatus(shown === 0
            ? 'This repository has no commits yet.'
            : `Showing the ${shown} most recent commits.`);
    }

    // Same helper as your HW5 component
    static safeUrl(value) {
        if (typeof value !== 'string') return null;
        try {
            const url = new URL(value);
            return url.protocol === 'https:' ? url.href : null;
        } catch {
            return null;
        }
    }
}

customElements.define('repo-activity', RepoActivity);

/* Page control + saved preference (outside the component) */

const COUNT_KEY = 'repo-activity-count';

function readCount() {
    try {
        const saved = Number(localStorage.getItem(COUNT_KEY));
        return ALLOWED_COUNTS.includes(saved) ? saved : 3;
    } catch {
        return 3;
    }
}

function saveCount(value) {
    try {
        localStorage.setItem(COUNT_KEY, String(value));
    } catch (err) {
        console.warn('The commit count preference could not be saved.', err);
    }
}

const activity = document.querySelector('repo-activity');
const countControl = document.querySelector('#commit-count');

if (activity && countControl) {
    const saved = readCount();
    activity.setAttribute('count', saved);
    countControl.value = String(saved);
    countControl.hidden = false;               // only shown when JS runs
    countControl.labels[0].hidden = false;

    countControl.addEventListener('change', () => {
        activity.setAttribute('count', countControl.value);
        saveCount(Number(countControl.value));
    });
}