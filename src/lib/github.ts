export type IssueAgent = 'codex' | 'claude' | 'agy' | 'backlog';

export interface CreateIssueInput {
    text: string;
    repo: string; // "owner/repo"
    agent: IssueAgent;
}

export interface CreatedIssue {
    number: number;
    html_url: string;
    repo: string;
}

function splitTitleAndBody(raw: string): { title: string; body: string } {
    const trimmed = raw.trim();
    const firstLine = trimmed.split(/\r?\n/)[0].trim();
    const firstSentence = firstLine.split(/(?<=[.!?])\s+/)[0].trim();
    const rawTitle = firstSentence.length <= 90 ? firstSentence : firstLine.slice(0, 87).trimEnd() + '...';
    const title = rawTitle || 'Babel voice capture';
    const body = [
        trimmed,
        '',
        '---',
        `_Captured via Babel (` + new Date().toISOString() + `)_`,
    ].join('\n');
    return { title, body };
}

export async function createGitHubIssue(
    input: CreateIssueInput,
    token: string
): Promise<CreatedIssue> {
    const repo = input.repo.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\/+$/, '');
    if (!/^[^/\s]+\/[^/\s]+$/.test(repo)) {
        throw new Error(`Invalid GitHub repo "${repo}" (expected owner/repo)`);
    }

    const { title, body } = splitTitleAndBody(input.text);
    const labels = ['babel'];
    if (input.agent !== 'backlog') {
        labels.push('ready', `agent:${input.agent}`);
    }

    const response = await fetch(`https://api.github.com/repos/${repo}/issues`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/vnd.github+json',
            'X-GitHub-Api-Version': '2022-11-28',
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title, body, labels }),
    });

    if (!response.ok) {
        let message = `GitHub issue failed (${response.status})`;
        try {
            const err = await response.json();
            message = err.message || message;
        } catch { /* non-JSON error */ }
        throw new Error(message);
    }

    const data = await response.json();
    return { number: data.number, html_url: data.html_url, repo };
}
