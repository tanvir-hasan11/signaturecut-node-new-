/**
 * Cloudflare Pages Function: POST /api/telegram-notify
 * Sends direct owner/staff notifications to Telegram when a customer books
 * an appointment or submits a contact inquiry.
 *
 * Configure these server-side Environment Variables in Cloudflare Pages:
 *   TELEGRAM_BOT_TOKEN  (from @BotFather)
 *   TELEGRAM_CHAT_ID    (owner/staff Telegram chat or group ID)
 */

interface Env {
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

interface BookingPayload {
  eventType: 'booking';
  ref: string;
  customerName: string;
  customerPhone: string;
  serviceName: string;
  stylistName: string;
  date: string;
  timeSlot: string;
  totalAmount: number;
  paymentMethod: string;
  notes?: string;
}

interface InquiryPayload {
  eventType: 'inquiry';
  ref: string;
  name: string;
  phone: string;
  email?: string;
  topic: string;
  message: string;
}

interface TestPayload {
  eventType: 'test';
  studioName?: string;
}

type NotifyPayload = BookingPayload | InquiryPayload | TestPayload;

function cleanText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val
    .replace(/[\r\n]+/g, ' ')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function formatMessage(payload: NotifyPayload): string | null {
  if (payload.eventType === 'booking') {
    const ref = cleanText(payload.ref, 24);
    const customerName = cleanText(payload.customerName, 80);
    const customerPhone = cleanText(payload.customerPhone, 28);
    const serviceName = cleanText(payload.serviceName, 100);
    const stylistName = cleanText(payload.stylistName, 80);
    const date = cleanText(payload.date, 20);
    const timeSlot = cleanText(payload.timeSlot, 20);
    const paymentMethod = cleanText(payload.paymentMethod, 30);
    const notes = cleanText(payload.notes, 200);
    const amount = Number.isFinite(payload.totalAmount)
      ? Math.max(0, Math.round(payload.totalAmount))
      : 0;

    if (!ref || !customerName || !customerPhone || !serviceName) {
      return null;
    }

    const lines = [
      `<b>New Booking — Signature Cut</b>`,
      `Ref: <code>${escapeHtml(ref)}</code>`,
      `Client: ${escapeHtml(customerName)}`,
      `Phone: ${escapeHtml(customerPhone)}`,
      `Service: ${escapeHtml(serviceName)}`,
      `Barber: ${escapeHtml(stylistName || 'Any Available')}`,
      `Schedule: ${escapeHtml(date)} · ${escapeHtml(timeSlot)}`,
      `Total: BDT ${amount.toLocaleString('en-IN')} (${escapeHtml(paymentMethod || 'Studio')})`,
    ];
    if (notes) {
      lines.push(`Notes: ${escapeHtml(notes)}`);
    }
    return lines.join('\n');
  }

  if (payload.eventType === 'inquiry') {
    const ref = cleanText(payload.ref, 24);
    const name = cleanText(payload.name, 80);
    const phone = cleanText(payload.phone, 28);
    const email = cleanText(payload.email, 120);
    const topic = cleanText(payload.topic, 80);
    const message = cleanText(payload.message, 400);

    if (!ref || !name || !phone || !message) {
      return null;
    }

    const lines = [
      `<b>New Contact Inquiry — Signature Cut</b>`,
      `Ref: <code>${escapeHtml(ref)}</code>`,
      `From: ${escapeHtml(name)}`,
      `Phone: ${escapeHtml(phone)}`,
      ...(email ? [`Email: ${escapeHtml(email)}`] : []),
      `Topic: ${escapeHtml(topic || 'General')}`,
      `Message: ${escapeHtml(message)}`,
    ];
    return lines.join('\n');
  }

  if (payload.eventType === 'test') {
    const studio = cleanText(payload.studioName, 80) || 'Signature Cut';
    return `<b>${escapeHtml(studio)}</b>\nTelegram booking notification test succeeded. New appointments will arrive here automatically.`;
  }

  return null;
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const { request, env } = context;

  const contentLength = Number(request.headers.get('content-length') || '0');
  if (contentLength > 4096) {
    return jsonResponse({ ok: false, error: 'Payload too large.' }, 413);
  }

  const botToken = (env.TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = (env.TELEGRAM_CHAT_ID || '').trim();

  if (!botToken || !chatId) {
    return jsonResponse(
      {
        ok: false,
        configured: false,
        error:
          'Telegram notifications are not configured yet. Add TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in Cloudflare Pages Environment Variables.',
      },
      503,
    );
  }

  if (!/^\d+:[a-zA-Z0-9_-]{20,}$/.test(botToken) || !/^-?\d+$/.test(chatId)) {
    return jsonResponse(
      { ok: false, configured: false, error: 'Invalid Telegram bot configuration format.' },
      500,
    );
  }

  let payload: NotifyPayload;
  try {
    const raw = await request.text();
    if (raw.length > 4096) {
      return jsonResponse({ ok: false, error: 'Payload too large.' }, 413);
    }
    payload = JSON.parse(raw) as NotifyPayload;
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
  }

  if (!payload || typeof payload !== 'object' || !('eventType' in payload)) {
    return jsonResponse({ ok: false, error: 'Missing eventType.' }, 400);
  }

  const text = formatMessage(payload);
  if (!text) {
    return jsonResponse({ ok: false, error: 'Invalid notification payload fields.' }, 400);
  }

  try {
    const telegramEndpoint = `https://api.telegram.org/bot${botToken}/sendMessage`;
    const tgRes = await fetch(telegramEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });

    if (!tgRes.ok) {
      return jsonResponse(
        { ok: false, configured: true, error: 'Telegram API rejected the message.' },
        502,
      );
    }

    return jsonResponse({ ok: true, configured: true });
  } catch {
    return jsonResponse(
      { ok: false, configured: true, error: 'Failed to reach Telegram API.' },
      502,
    );
  }
}
