import { formatStars } from './github.js';

export function initFirebase() {
  if (!process.env.BARK_KEY) throw new Error('缺少 BARK_KEY，请在 .env 中配置');
  console.log('Bark 推送已就绪');
}

export async function sendToAll(repos) {
  const key = process.env.BARK_KEY;
  const top5 = repos.slice(0, 5);

  // 每个项目单独推一条，点击直接跳转 GitHub
  const results = await Promise.allSettled(
    top5.map((r) =>
      fetch('https://api.day.app/push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          device_key: key,
          title: `🔥 ${r.name}`,
          body: `⭐${formatStars(r.stars)}  ${r.desc}`,
          url: r.url,
          group: 'GitHub热门',
          level: 'timeSensitive',
          sound: 'default',
        }),
      }).then(async (res) => {
        const json = await res.json();
        if (json.code !== 200) throw new Error(json.message);
      })
    )
  );

  const success = results.filter((r) => r.status === 'fulfilled').length;
  results
    .filter((r) => r.status === 'rejected')
    .forEach((r) => console.error('推送失败:', r.reason?.message));
  console.log(`推送完成: ${success}/${top5.length} 成功`);
}
