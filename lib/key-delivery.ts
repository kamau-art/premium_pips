import type { CheckoutOrder } from "@/lib/order-store";

export type KeyDeliveryResult = {
  sent: boolean;
  channel: "email" | "telegram";
  reason?: "not-configured" | "invalid-destination" | "send-failed";
};

export function formatKeyDeliveryMessage(key: string): string {
  return `Your lifetime license/access key is ready\n\n${key}\n\nSign in to the app and paste the key into Licence/Access code.`;
}

export async function sendKey(order: CheckoutOrder, key: string): Promise<KeyDeliveryResult> {
  const channel = order.delivery === "telegram" ? "telegram" : "email";
  if (!order.contact) return { sent: false, channel, reason: "invalid-destination" };

  if (channel === "email") return sendEmail(order.contact, order.ref, key);
  return sendTelegram(order.contact, order.ref, key);
}

async function sendEmail(to: string, orderRef: string, key: string): Promise<KeyDeliveryResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM;
  if (!apiKey || !from) return { sent: false, channel: "email", reason: "not-configured" };

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
      body: JSON.stringify({ from, to, subject: "Your lifetime license/access key is ready", text: `${formatKeyDeliveryMessage(key)}\n\nOrder reference: ${orderRef}` }),
    });
    return response.ok ? { sent: true, channel: "email" } : { sent: false, channel: "email", reason: "send-failed" };
  } catch {
    return { sent: false, channel: "email", reason: "send-failed" };
  }
}

async function sendTelegram(contact: string, orderRef: string, key: string): Promise<KeyDeliveryResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return { sent: false, channel: "telegram", reason: "not-configured" };
  const chatId = contact.startsWith("@") || /^-?\d+$/.test(contact) ? contact : null;
  if (!chatId) return { sent: false, channel: "telegram", reason: "invalid-destination" };

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: `${formatKeyDeliveryMessage(key)}\n\nOrder reference: ${orderRef}` }),
    });
    return response.ok ? { sent: true, channel: "telegram" } : { sent: false, channel: "telegram", reason: "send-failed" };
  } catch {
    return { sent: false, channel: "telegram", reason: "send-failed" };
  }
}
