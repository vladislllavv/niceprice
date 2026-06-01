require('dotenv').config();
const { Telegraf } = require('telegraf');

const bot = new Telegraf(process.env.BOT_TOKEN);
const API = process.env.BACKEND_URL || 'http://localhost:3000';
const ADMIN_IDS = process.env.ADMIN_TELEGRAM_IDS?.split(',').map(Number).filter(Boolean) || [];

bot.start((ctx) => {
  ctx.reply('Добро пожаловать! Нажмите кнопку ниже, чтобы создать заявку.', {
    reply_markup: {
      inline_keyboard: [
        [{ text: '💸 Создать заявку', web_app: { url: process.env.APP_URL || 'http://localhost:3000' } }]
      ]
    }
  });
});

bot.command('status', async (ctx) => {
  const tgId = ctx.from.id.toString();
  try {
    const res = await fetch(`${API}/api/status/${tgId}`);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();

    if (!data.length) return ctx.reply('У вас нет заявок.');

    const last = data[0];
    const msg = `📊 Последняя заявка:\nСумма: ${last.amount} ${last.currency}\nКуда: ${last.recipient} (${last.platform})\nСтатус: ${last.status.toUpperCase()}\n${last.admin_comment ? 'Комментарий: ' + last.admin_comment : ''}`;
    ctx.reply(msg);
  } catch (e) {
    console.error(e);
    ctx.reply('❌ Не удалось загрузить статус');
  }
});

// Админ-команды
bot.command('approve', async (ctx) => {
  if (!ADMIN_IDS.includes(ctx.from.id)) return;
  const id = ctx.message.text.split(' ')[1];
  if (!id) return ctx.reply('Укажите ID заявки: /approve 1');
  await updateStatus(ctx, id, 'approved', '✅ Одобрено. В работе.');
});

bot.command('done', async (ctx) => {
  if (!ADMIN_IDS.includes(ctx.from.id)) return;
  const id = ctx.message.text.split(' ')[1];
  if (!id) return ctx.reply('Укажите ID заявки: /done 1');
  await updateStatus(ctx, id, 'completed', '💸 Оплата выполнена. Чек прикреплён.');
});

bot.command('reject', async (ctx) => {
  if (!ADMIN_IDS.includes(ctx.from.id)) return;
  const id = ctx.message.text.split(' ')[1];
  if (!id) return ctx.reply('Укажите ID заявки: /reject 1');
  await updateStatus(ctx, id, 'rejected', '❌ Отклонено. Проверьте реквизиты.');
});

// Админ: список последних заявок
bot.command('requests', async (ctx) => {
  if (!ADMIN_IDS.includes(ctx.from.id)) return;
  try {
    const res = await fetch(`${API}/api/admin/requests?admin_key=${encodeURIComponent(process.env.ADMIN_KEY)}`);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    if (!data.length) return ctx.reply('Заявок нет.');

    const lines = data.map(r => `#${r.id} | ${r.amount} ${r.currency} → ${r.recipient} | ${r.status}`).join('\n');
    ctx.reply(`📋 Последние заявки:\n${lines}`);
  } catch (e) {
    console.error(e);
    ctx.reply('❌ Не удалось загрузить заявки');
  }
});

async function updateStatus(ctx, id, status, comment) {
  try {
    const res = await fetch(`${API}/api/admin/update`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status, comment, admin_key: process.env.ADMIN_KEY })
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    ctx.reply(`Статус #${id} обновлён на ${status}`);
  } catch (e) {
    console.error(e);
    ctx.reply('❌ Ошибка обновления');
  }
}

bot.launch();
console.log('🤖 Бот запущен');

// Graceful stop
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
