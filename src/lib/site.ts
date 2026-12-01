/**
 * Public identity of the site — what search engines and link previews see.
 * The canonical origin is fixed rather than read from the request, so every
 * deployment (preview, staging) points canonical URLs at production.
 */
export const SITE_URL = 'https://memoraise.pro.vn';

export const SITE_NAME = 'Memoraise';

export const SITE_TITLE = 'Memoraise - Học từ vựng tiếng Anh với Flashcard & Lặp lại ngắt quãng';

export const SITE_DESCRIPTION =
  'Học từ vựng tiếng Anh bằng flashcard, quiz và phương pháp lặp lại ngắt quãng (SRS). Phiên âm IPA, phát âm chuẩn, nhắc ôn tập đúng lúc — nhớ lâu chỉ với 5 phút mỗi ngày.';

export const SITE_KEYWORDS = [
  'học từ vựng tiếng Anh',
  'flashcard tiếng Anh',
  'lặp lại ngắt quãng',
  'spaced repetition',
  'SRS',
  'app học từ vựng',
  'từ vựng IELTS',
  'từ vựng TOEIC',
  'phiên âm IPA',
  'học tiếng Anh online',
];

/**
 * Where the app lives. It stays on `app.` while the public pages are on the root
 * domain: sessions, installed PWAs and Push Subscriptions are bound to that origin.
 */
export const APP_CANONICAL_URL = 'https://app.memoraise.pro.vn/app';

/** Where every "start" button on the public pages leads. */
export const APP_URL = process.env.NODE_ENV === 'production' ? APP_CANONICAL_URL : '/app';

/** Support contacts, shown in the landing footer and on the profile tab. */
export const SUPPORT_EMAIL = 'caodangkhoa600@gmail.com';

/** Display form; `SUPPORT_PHONE_TEL` is what the `tel:` link dials. */
export const SUPPORT_PHONE = '0332 366 460';
export const SUPPORT_PHONE_TEL = '+84332366460';

export const SOCIAL_LINKS = {
  facebook: 'https://www.facebook.com/profile.php?id=61596808872505',
  tiktok: 'https://www.tiktok.com/@memoraise0',
} as const;
