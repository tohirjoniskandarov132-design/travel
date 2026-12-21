import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = __dirname.endsWith('dist-server')
  ? path.resolve(__dirname, '..')
  : __dirname;
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const BOOKINGS_FILE = path.resolve(DATA_DIR, 'bookings.json');

const ALLOWED_TOURS: Record<string, string> = {
  'bir-kunlik': 'Samarqand bo‘ylab 1 kunlik sayohat',
  'ikki-kunlik': '2 kunlik tarixiy sayohat',
  'uch-kunlik': '3 kunlik premium sayohat',
  oilaviy: 'Oilaviy sayohat',
  'individual-gid': 'Individual gid bilan sayohat',
};

interface StoredBooking {
  id: string;
  fullName: string;
  phone: string;
  tourId: string;
  tourTitle: string;
  tourDate: string;
  guests: number;
  notes: string;
  createdAt: string;
  telegramStatus: 'sent' | 'not_configured' | 'failed';
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function sanitizeMultiline(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 9 && digits.length <= 15;
}

function isValidDateString(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  const today = new Date();
  const todayUtc = Date.UTC(
    today.getUTCFullYear(),
    today.getUTCMonth(),
    today.getUTCDate()
  );
  return parsed.getTime() >= todayUtc;
}

async function ensureStorageReady(): Promise<void> {
  if (!DATA_DIR.startsWith(ROOT_DIR + path.sep)) {
    throw new Error('Invalid storage path configuration');
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readBookings(): Promise<StoredBooking[]> {
  try {
    const raw = await fs.readFile(BOOKINGS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredBooking[]) : [];
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code === 'ENOENT') return [];
    throw err;
  }
}

async function writeBookings(bookings: StoredBooking[]): Promise<void> {
  await ensureStorageReady();
  const tempFile = path.resolve(
    DATA_DIR,
    `.bookings.${crypto.randomBytes(6).toString('hex')}.tmp`
  );
  await fs.writeFile(tempFile, JSON.stringify(bookings, null, 2), 'utf8');
  await fs.rename(tempFile, BOOKINGS_FILE);
}

async function sendTelegramNotification(
  booking: StoredBooking
): Promise<'sent' | 'not_configured' | 'failed'> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (!botToken || !chatId) {
    return 'not_configured';
  }

  const lines = [
    'Yangi sayohat buyurtmasi — Samarkand Travel',
    `Buyurtma kodi: ${booking.id}`,
    `Mijoz: ${booking.fullName}`,
    `Telefon: ${booking.phone}`,
    `Sayohat turi: ${booking.tourTitle}`,
    `Sana: ${booking.tourDate}`,
    `Odamlar soni: ${booking.guests} nafar`,
  ];

  if (booking.notes) {
    lines.push(`Izoh: ${booking.notes}`);
  }

  lines.push(`Yuborilgan vaqt: ${booking.createdAt}`);

  try {
    const endpoint = `https://api.telegram.org/bot${encodeURIComponent(botToken)}/sendMessage`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: lines.join('\n'),
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      console.error('Telegram API non-OK response status:', response.status);
      return 'failed';
    }

    const result = (await response.json()) as { ok?: boolean };
    return result.ok === true ? 'sent' : 'failed';
  } catch (err) {
    console.error(
      'Telegram notification failed:',
      err instanceof Error ? err.message : 'Unknown error'
    );
    return 'failed';
  }
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/bookings', async (req: Request, res: Response) => {
    try {
      const body = req.body as Record<string, unknown> | undefined;
      if (!body || typeof body !== 'object') {
        res.status(400).json({
          ok: false,
          error: 'So‘rov ma’lumotlari noto‘g‘ri yuborildi.',
        });
        return;
      }

      const fullName = sanitizeText(body.fullName, 120);
      const phone = sanitizeText(body.phone, 32);
      const tourId = sanitizeText(body.tourId, 40);
      const tourDate = sanitizeText(body.tourDate, 16);
      const guestsRaw = Number(body.guests);
      const notes = sanitizeMultiline(body.notes, 800);

      const fieldErrors: Record<string, string> = {};

      if (fullName.length < 3) {
        fieldErrors.fullName = 'Ism va familiyangizni to‘liq kiriting.';
      }
      if (!isValidPhone(phone)) {
        fieldErrors.phone = 'To‘g‘ri telefon raqamini kiriting (kamida 9 ta raqam).';
      }
      if (!Object.prototype.hasOwnProperty.call(ALLOWED_TOURS, tourId)) {
        fieldErrors.tourId = 'Sayohat turini ro‘yxatdan tanlang.';
      }
      if (!isValidDateString(tourDate)) {
        fieldErrors.tourDate = 'Bugungi yoki kelgusi sanani tanlang.';
      }
      if (!Number.isInteger(guestsRaw) || guestsRaw < 1 || guestsRaw > 30) {
        fieldErrors.guests = 'Odamlar soni 1 dan 30 gacha bo‘lishi kerak.';
      }

      if (Object.keys(fieldErrors).length > 0) {
        res.status(400).json({
          ok: false,
          error: 'Iltimos, belgilangan maydonlarni to‘g‘ri to‘ldiring.',
          fieldErrors,
        });
        return;
      }

      const idSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
      const bookingId = `SMK-${new Date().getUTCFullYear()}-${idSuffix}`;

      const booking: StoredBooking = {
        id: bookingId,
        fullName,
        phone,
        tourId,
        tourTitle: ALLOWED_TOURS[tourId],
        tourDate,
        guests: guestsRaw,
        notes,
        createdAt: new Date().toISOString(),
        telegramStatus: 'not_configured',
      };

      const telegramStatus = await sendTelegramNotification(booking);
      booking.telegramStatus = telegramStatus;

      const existing = await readBookings();
      existing.push(booking);
      await writeBookings(existing);

      const message =
        telegramStatus === 'sent'
          ? 'Buyurtmangiz serverda saqlandi va menejerlarimizga Telegram orqali yuborildi. Tez orada siz bilan bog‘lanamiz.'
          : telegramStatus === 'not_configured'
            ? 'Buyurtmangiz serverda muvaffaqiyatli saqlandi, biroq Telegram bildirishnoma boti hali sozlanmagan. Tezkor javob uchun telefon yoki Telegram orqali bog‘lanishingiz mumkin.'
            : 'Buyurtmangiz serverda saqlandi, biroq Telegramga yuborishda vaqtinchalik xatolik yuz berdi. Iltimos, telefon orqali tasdiqlashingiz mumkin.';

      res.status(201).json({
        ok: true,
        bookingId: booking.id,
        saved: true,
        telegramSent: telegramStatus === 'sent',
        telegramStatus,
        message,
      });
    } catch (err) {
      console.error(
        'Failed to persist booking:',
        err instanceof Error ? err.message : 'Unknown error'
      );
      res.status(500).json({
        ok: false,
        saved: false,
        telegramSent: false,
        error:
          'Buyurtmani serverda saqlashda xatolik yuz berdi. Iltimos, birozdan so‘ng qayta urinib ko‘ring yoki telefon orqali bog‘laning.',
      });
    }
  });

  const isProd =
    process.env.NODE_ENV === 'production' || __dirname.endsWith('dist-server');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Samarkand Travel server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Server boot failed:', err);
  process.exit(1);
});
