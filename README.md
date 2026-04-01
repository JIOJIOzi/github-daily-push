# GitHub Daily Push

每日推送 GitHub 热门项目到手机锁屏通知。

## 项目结构

```
github-daily-push/
├── server/          # Node.js 后端（抓取 GitHub + FCM 推送）
│   ├── src/
│   │   ├── index.js    # 主入口，Express + cron
│   │   ├── github.js   # GitHub API 抓取
│   │   ├── fcm.js      # Firebase 推送
│   │   └── db.js       # JSON 文件存储 token
│   ├── .env.example
│   └── package.json
└── app/             # Expo React Native 手机 App
    ├── app/index.jsx
    ├── app.json
    └── package.json
```

## 启动步骤

### 第一步：Firebase 配置
1. 去 https://console.firebase.google.com 新建项目
2. 项目设置 → 服务账号 → 生成新的私钥 → 下载 JSON
3. 把 JSON 文件放到 server/ 目录，命名为 `firebase-service-account.json`

### 第二步：启动后端
```bash
cd server
cp .env.example .env
npm install
npm run dev
```

### 第三步：启动 App
```bash
cd app
npm install
npx expo start
```
用手机扫描二维码，在 Expo Go app 中打开

### 第四步：测试推送
```bash
# 手动触发推送（测试用）
curl -X POST http://localhost:3000/push/now

# 查看热门项目数据
curl http://localhost:3000/repos
```

## 部署建议（让后端一直运行）
- 免费: Railway.app / Render.com
- 付费: 自己的服务器 + PM2
