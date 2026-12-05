import { Appointment, ContactInquiry } from '../types/salon';

export interface TelegramNotifyResult {
  ok: boolean;
  configured?: boolean;
  error?: string;
}

async function postTelegramEvent(body: Record<string, unknown>): Promise<TelegramNotifyResult> {
  try {
    const res = await fetch('/api/telegram-notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return {
        ok: false,
        configured: false,
        error:
          'Telegram notification endpoint is active once deployed to Cloudflare Pages with TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID.',
      };
    }

    const data = (await res.json()) as TelegramNotifyResult;
    return data;
  } catch {
    return {
      ok: false,
      configured: false,
      error: 'Could not reach /api/telegram-notify endpoint.',
    };
  }
}

export function notifyTelegramNewBooking(apt: Appointment): Promise<TelegramNotifyResult> {
  return postTelegramEvent({
    eventType: 'booking',
    ref: apt.ref,
    customerName: apt.customerName,
    customerPhone: apt.customerPhone,
    serviceName: apt.serviceName,
    stylistName: apt.stylistName,
    date: apt.date,
    timeSlot: apt.timeSlot,
    totalAmount: apt.totalAmount,
    paymentMethod: apt.paymentMethod,
    notes: apt.notes,
  });
}

export function notifyTelegramNewInquiry(inq: ContactInquiry): Promise<TelegramNotifyResult> {
  return postTelegramEvent({
    eventType: 'inquiry',
    ref: inq.ref,
    name: inq.name,
    phone: inq.phone,
    email: inq.email,
    topic: inq.topic,
    message: inq.message,
  });
}

export function sendTelegramTestAlert(studioName: string): Promise<TelegramNotifyResult> {
  return postTelegramEvent({
    eventType: 'test',
    studioName,
  });
}
