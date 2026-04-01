// 从 GitHub API 抓取热门项目
export async function fetchTrendingRepos(days = 1, count = 20) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
    .toISOString()
    .split('T')[0];

  const headers = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (process.env.GITHUB_TOKEN) {
    headers['Authorization'] = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const url =
    `https://api.github.com/search/repositories` +
    `?q=created:>${since}&sort=stars&order=desc&per_page=${count}`;

  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`GitHub API error: ${res.status}`);

  const { items } = await res.json();

  return items.map((r) => ({
    name: r.full_name,
    desc: r.description?.slice(0, 120) || '暂无描述',
    stars: r.stargazers_count,
    url: r.html_url,
    lang: r.language || 'Unknown',
    topics: r.topics?.slice(0, 3) || [],
  }));
}

// 格式化 star 数，如 12300 → 12.3k
export function formatStars(n) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
}
