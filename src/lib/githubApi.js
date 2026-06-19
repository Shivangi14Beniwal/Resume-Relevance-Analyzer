function extractUsername(input) {
  const trimmed = input.trim();
  const urlMatch = trimmed.match(/github\.com\/([A-Za-z0-9-]+)/i);
  if (urlMatch) return urlMatch[1];
  return trimmed.replace(/^@/, "");
}

/**
 * Fetch a user's public, non-fork repositories from the GitHub REST API.
 * No authentication needed for public data (subject to GitHub's anonymous
 * rate limit of 60 requests/hour per IP).
 */
export async function fetchGithubProjects(usernameOrUrl) {
  const username = extractUsername(usernameOrUrl);
  if (!username) throw new Error("Enter a GitHub username or profile URL.");

  const res = await fetch(
    `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`,
    { headers: { Accept: "application/vnd.github+json" } }
  );

  if (!res.ok) {
    if (res.status === 404) throw new Error(`GitHub user "${username}" wasn't found.`);
    if (res.status === 403) throw new Error("GitHub's public API rate limit was hit — wait a few minutes and retry.");
    throw new Error(`GitHub API error (status ${res.status}).`);
  }

  const repos = await res.json();

  return repos
    .filter((r) => !r.fork && !r.archived)
    .map((r) => ({
      name: r.name,
      description: r.description || "",
      language: r.language || "",
      topics: r.topics || [],
      url: r.html_url,
      stars: r.stargazers_count || 0,
      updatedAt: r.updated_at,
      text: [r.name.replace(/[-_]/g, " "), r.description || "", r.language || "", (r.topics || []).join(" ")].join(" "),
    }))
    .sort((a, b) => b.stars - a.stars || new Date(b.updatedAt) - new Date(a.updatedAt));
}
