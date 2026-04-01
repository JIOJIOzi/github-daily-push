// 轻量级 JSON 文件数据库，存储设备 FCM Token
import { readFileSync, writeFileSync, existsSync } from 'fs';

const DB_PATH = './data.json';

function load() {
  if (!existsSync(DB_PATH)) return { tokens: [] };
  return JSON.parse(readFileSync(DB_PATH, 'utf-8'));
}

function save(data) {
  writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

export function addToken(token) {
  const db = load();
  if (!db.tokens.includes(token)) {
    db.tokens.push(token);
    save(db);
  }
}

export function removeToken(token) {
  const db = load();
  db.tokens = db.tokens.filter((t) => t !== token);
  save(db);
}

export function getAllTokens() {
  return load().tokens;
}
