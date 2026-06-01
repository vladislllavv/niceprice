# 💸 Telegram Payment Agent — MVP

Минимально жизнеспособный продукт (MVP) для приёма заявок на оплату в Китай через **Telegram Mini App**.

## Возможности
- Пользователь открывает Mini App из бота и оставляет заявку (Alipay / WeChat Pay)
- Заявка сохраняется в SQLite
- Пользователь проверяет статус через `/status`
- Администратор управляет заявками через команды бота (`/approve`, `/done`, `/reject`, `/requests`)

## Структура проекта

```
├── backend/
│   ├── db.js          # SQLite инициализация
│   └── server.js      # Express API + статика фронта
├── frontend/
│   └── index.html     # Telegram Mini App
├── bot/
│   └── bot.js         # Telegraf бот
├── .env.example       # Шаблон переменных окружения
└── package.json
```

## 🚀 Быстрый старт

### 1. Установка

```bash
npm install
```

### 2. Настройка окружения

Скопируйте `.env.example` в `.env` и заполните:

```bash
cp .env.example .env
```

| Переменная | Описание |
|------------|----------|
| `BOT_TOKEN` | Токен от [@BotFather](https://t.me/BotFather) |
| `BACKEND_URL` | URL бэкенда (для бота). Локально: `http://localhost:3000` |
| `APP_URL` | **HTTPS** URL Mini App. Локально: `https://your-ngrok-domain.ngrok.io` |
| `ADMIN_KEY` | Секретный ключ для админ-API |
| `ADMIN_TELEGRAM_IDS` | Telegram ID админов через запятую |
| `PORT` | Порт сервера (по умолчанию 3000) |

### 3. Telegram Mini App

1. В [@BotFather](https://t.me/BotFather) создайте бота и получите `BOT_TOKEN`
2. В BotFather: `/mybots` → ваш бот → **Bot Settings** → **Menu Button** → **Configure menu button**:
   - Name: `💸 Создать заявку`
   - URL: ваш `APP_URL` (должен быть **HTTPS**)
3. Или используйте Inline-кнопку `web_app`, которую бот отправляет при `/start`

### 4. Запуск локально

```bash
npm run dev
```

Запускает одновременно бэкенд (`backend/server.js`) и бота (`bot/bot.js`).

> **Важно:** для локального теста Mini App нужен HTTPS-адрес (Telegram требует). Используйте [ngrok](https://ngrok.com/) или аналог:
> ```bash
> ngrok http 3000
> ```
> Пропишите полученный HTTPS-URL в `APP_URL` в `.env` и перезапустите.

## 📋 Админ-команды бота

Отправляются админам (список в `ADMIN_TELEGRAM_IDS`):

| Команда | Описание |
|---------|----------|
| `/requests` | Список последних заявок |
| `/approve <id>` | Одобрить заявку |
| `/done <id>` | Отметить выполненной |
| `/reject <id>` | Отклонить заявку |

Пример: `/approve 3`

## 🏗 Деплой на сервер (Render / Railway / VPS)

1. Загрузите код на платформу
2. Установите переменные окружения (все из `.env`)
3. Убедитесь, что `APP_URL` и `BACKEND_URL` используют **HTTPS**
4. Команда старта: `npm start` (только бэкенд) + `npm run bot` (бот), или одновременно через `npm run dev`

## ⚠️ Безопасность

- `ADMIN_KEY` должен быть длинным случайным строком
- В продакшене замените SQLite на PostgreSQL/MySQL
- Добавьте валидацию `initData` от Telegram WebApp для проверки подлинности `telegram_id`
- Используйте HTTPS повсюду
