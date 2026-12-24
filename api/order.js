const TARGETS = [
  {
    tokenEnv: "TELEGRAM_PERSONAL_BOT_TOKEN",
    chatEnv: "TELEGRAM_PERSONAL_CHAT_ID",
    fallbackChatId: "547161669",
  },
  {
    tokenEnv: "TELEGRAM_WORK_BOT_TOKEN",
    chatEnv: "TELEGRAM_WORK_CHAT_ID",
    fallbackChatId: "1059250772",
  },
];

const SALESDRIVE_ORDERS_URL = "https://picnic-shop.salesdrive.me/api/orders";
const SALESDRIVE_SOURCE = "afgan-kazan-boro.vercel.app";

function clean(value, max) {
  return String(value || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function parsePrice(value) {
  const digits = String(value || "").replace(/[^\d]/g, "");
  if (!digits) return undefined;
  const amount = Number(digits);
  return Number.isFinite(amount) ? amount : undefined;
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

async function sendSalesDrive(order) {
  const apiKey = process.env.SALESDRIVE_API_KEY;
  if (!apiKey) return;

  const product = {
    name: order.kazan || "Замовлення з сайту",
    amount: 1,
  };
  const priceValue = parsePrice(order.price);
  if (priceValue !== undefined) product.costPerItem = priceValue;
  if (order.volume) product.description = `Об'єм: ${order.volume} л`;

  const comment = [
    order.kazan ? `Казан: ${order.kazan}` : "",
    order.volume ? `Об'єм: ${order.volume} л` : "",
    order.price ? `Ціна: ${order.price}` : "",
    `Джерело: ${SALESDRIVE_SOURCE}`,
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const response = await fetch(SALESDRIVE_ORDERS_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Api-Key": apiKey,
      },
      body: JSON.stringify({
        getResultData: 1,
        fName: order.name,
        phone: order.phone,
        utmSource: SALESDRIVE_SOURCE,
        comment,
        products: [product],
      }),
      signal: AbortSignal.timeout(8000),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || payload.success === false) return;
  } catch {
    // Telegram already succeeded; a SalesDrive error must not fail the order.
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
    await sendSalesDrive({ name, phone, kazan, volume, price });
    res.status(200).json({ ok: true });
  } catch {
    res.status(502).json({ ok: false });
  }
}
