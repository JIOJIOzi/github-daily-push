import 'dotenv/config';
import express from 'express';
import cron from 'node-cron';
import { fetchTrendingRepos } from './github.js';
import { initFirebase, sendToAll } from './fcm.js';

const app = express();
app.use(express.json());

// ── 手动触发推送（调试用）──────────────────────────────────
app.post('/push/now', async (req, res) => {
  try {
    console.log('手动触发推送...');
    const repos = await fetchTrendingRepos();
    await sendToAll(repos);
    res.json({ ok: true, count: repos.length });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// ── 查看最新热门（调试用）─────────────────────────────────
app.get('/repos', async (req, res) => {
  try {
    const repos = await fetchTrendingRepos();
    res.json(repos);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── 定时任务 ───────────────────────────────────────────────
const cronExpr = process.env.PUSH_CRON || '0 8 * * *';
cron.schedule(
  cronExpr,
  async () => {
    console.log(`[${new Date().toLocaleString()}] 开始每日推送...`);
    try {
      const repos = await fetchTrendingRepos();
      await sendToAll(repos);
    } catch (e) {
      console.error('推送失败:', e.message);
    }
  },
  { timezone: 'Asia/Shanghai' }
);

// ── 启动 ───────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;

initFirebase();
app.listen(PORT, () => {
  console.log(`服务启动在 http://localhost:${PORT}`);
  console.log(`定时推送: ${cronExpr} (上海时区)`);
});
