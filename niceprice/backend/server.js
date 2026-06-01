require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./db');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// Создание заявки
app.post('/api/request', (req, res) => {
  const { telegram_id, username, amount, currency, recipient, platform, purpose } = req.body;

  if (!telegram_id || !amount || !recipient || !platform) {
    return res.status(400).json({ error: 'Заполнены не все обязательные поля' });
  }

  const stmt = db.prepare(
    'INSERT INTO requests (telegram_id, username, amount, currency, recipient, platform, purpose) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );

  stmt.run([telegram_id, username || null, amount, currency, recipient, platform, purpose || null], function(err) {
    if (err) {
      console.error('DB insert error:', err);
      return res.status(500).json({ error: 'Ошибка БД' });
    }
    res.json({ success: true, id: this.lastID });
  });

  stmt.finalize();
});

// Проверка статуса
app.get('/api/status/:tg_id', (req, res) => {
  db.all(
    'SELECT * FROM requests WHERE telegram_id = ? ORDER BY created_at DESC LIMIT 5',
    [req.params.tg_id],
    (err, rows) => {
      if (err) {
        console.error('DB select error:', err);
        return res.status(500).json({ error: 'Ошибка' });
      }
      res.json(rows);
    }
  );
});

// Админ: обновление статуса
app.post('/api/admin/update', (req, res) => {
  const { id, status, comment, admin_key } = req.body;

  if (admin_key !== process.env.ADMIN_KEY) {
    return res.status(403).json({ error: 'Доступ запрещён' });
  }

  if (!['pending', 'approved', 'processing', 'completed', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Некорректный статус' });
  }

  db.run(
    'UPDATE requests SET status = ?, admin_comment = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [status, comment || null, id],
    (err) => {
      if (err) {
        console.error('DB update error:', err);
        return res.status(500).json({ error: 'Ошибка обновления' });
      }
      res.json({ success: true });
    }
  );
});

// Админ: получение последних заявок (для бота)
app.get('/api/admin/requests', (req, res) => {
  const { admin_key } = req.query;
  if (admin_key !== process.env.ADMIN_KEY) {
    return res.status(403).json({ error: 'Доступ запрещён' });
  }
  db.all(
    'SELECT * FROM requests ORDER BY created_at DESC LIMIT 20',
    [],
    (err, rows) => {
      if (err) {
        console.error('DB admin select error:', err);
        return res.status(500).json({ error: 'Ошибка' });
      }
      res.json(rows);
    }
  );
});

// Раздача фронта
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

app.listen(PORT, () => console.log(`🟢 Backend запущен на порту ${PORT}`));
