const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, 'payments.db');

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) console.error('❌ Ошибка подключения к БД:', err);
  else console.log('✅ SQLite подключён');
});

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    telegram_id TEXT NOT NULL,
    username TEXT,
    amount REAL NOT NULL,
    currency TEXT NOT NULL CHECK(currency IN ('RUB','CNY')),
    recipient TEXT NOT NULL,
    platform TEXT NOT NULL CHECK(platform IN ('alipay','wechat')),
    purpose TEXT,
    status TEXT DEFAULT 'pending',
    admin_comment TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
});

module.exports = db;
