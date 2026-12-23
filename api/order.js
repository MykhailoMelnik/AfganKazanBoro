const TARGETS = [
  {
    tokenEnv: "TELEGRAM_PERSONAL_BOT_TOKEN",
    chatEnv: "TELEGRAM_PERSONAL_CHAT_ID",
    fallbackChatId: "547161669",
  },
  {
    tokenEnv: "TELEGRAM_WORK_BOT_TOKEN",
    chatEnv: "TELEGRAM_WORK_CHAT_ID",
    fallbackChatId: "1585862475",
  },
];

function clean(value, max) {
  return String(value || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

async function sendTelegram(token, chatId, text) {
  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      disable_web_page_preview: true,
    }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || !payload.ok) {
    throw new Error("telegram_send_failed");
  }
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ ok: false });
    return;
  }

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const name = clean(body.name, 80);
  const phone = clean(body.phone, 40);
  const kazan = clean(body.kazan, 180);
  const volume = clean(body.volume, 12);
  const price = clean(body.price, 40);

  if (!name || !phone) {
    res.status(400).json({ ok: false });
    return;
  }

  const text = [
    "Нове замовлення",
    `Ім'я: ${name}`,
    `Телефон: ${phone}`,
    kazan ? `Казан: ${kazan}` : "",
    volume ? `Об'єм: ${volume} л` : "",
    price ? `Ціна: ${price}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  try {
    await Promise.all(
      TARGETS.map((target) => {
        const token = process.env[target.tokenEnv];
        const chatId = process.env[target.chatEnv] || target.fallbackChatId;
        if (!token || !chatId) throw new Error("telegram_config_missing");
        return sendTelegram(token, chatId, text);
      })
    );
    res.status(200).json({ ok: true });
  } catch {
    res.status(502).json({ ok: false });
  }
}
