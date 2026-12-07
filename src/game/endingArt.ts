// Ending cinematic registry + timeline (single source of truth for engine & UI).
// The five story paintings are optimized WebP files in public/assets/ending/.

export interface EndingFrame {
  src: string;
  caption: string;
}

export const ENDING_ART: EndingFrame[] = [
  {
    src: "/assets/ending/1a.webp",
    caption:
      "سرما، شهر را در سکوتی بی‌پایان فرو برده بود؛ ربات‌ها در دل یخ‌ها، آخرین خاطرهٔ روزهای روشن را به خواب سپرده بودند.",
  },
  {
    src: "/assets/ending/2a.webp",
    caption:
      "کوکی آخرین نیروی باقی‌مانده‌اش را جمع کرد و کلیدِ کوک را در جایگاه خورشید جا انداخت؛ آن‌سوی کوه‌ها، نخستین خط نور پدیدار شد.",
  },
  {
    src: "/assets/ending/3a.webp",
    caption:
      "نخستین پرتوها بر برج‌ها نشستند. یخ‌ها ترک برداشتند و قطره‌ها، آرام‌آرام، سکوت شهر را شکستند.",
  },
  {
    src: "/assets/ending/4a.webp",
    caption:
      "چرخ‌دنده‌های عظیم دوباره به حرکت درآمدند؛ نور به پنجره‌ها رسید و قلب‌های خاموش، یکی پس از دیگری روشن شدند.",
  },
  {
    src: "/assets/ending/5a.webp",
    caption:
      "شهر دوباره جان گرفت؛ اما بر فراز برج، کوکی بی‌حرکت ماند. آخرین کوکش را برای بازگشتِ صبح بخشیده بود.",
  },
];

// ---- Cinematic timeline (seconds from ending start) ----
// Act 1 (in-world key seating, 0..6s) -> fade to black -> 5 story paintings.
export const ENDING_FADE_START = 6.0;
export const ENDING_FADE_DUR = 0.85;
export const ENDING_CINE_START = ENDING_FADE_START + ENDING_FADE_DUR;
// Each painting fades out to near-black before the next one fades in.
export const ENDING_FRAME_FADE = 0.48;
export const ENDING_FRAME_HOLD = 6.0;
export const ENDING_FRAME_BLACK_HOLD = 0.24;
export const ENDING_FRAME_VISIBLE = ENDING_FRAME_FADE * 2 + ENDING_FRAME_HOLD;
export const ENDING_FRAME_INTERVAL = ENDING_FRAME_VISIBLE + ENDING_FRAME_BLACK_HOLD;
export const ENDING_FRAME_DUR = ENDING_FRAME_VISIBLE;
export const ENDING_TOTAL =
  ENDING_CINE_START +
  (ENDING_ART.length - 1) * ENDING_FRAME_INTERVAL +
  ENDING_FRAME_VISIBLE +
  0.4;

export function endingFrameStart(index: number): number {
  return ENDING_CINE_START + index * ENDING_FRAME_INTERVAL;
}

/** Opacity for one frame. Every image appears from black and fades fully back to black. */
export function endingFrameAlpha(index: number, t: number): number {
  const age = t - endingFrameStart(index);
  if (age < 0 || age >= ENDING_FRAME_VISIBLE) return 0;

  const fadeInEnd = ENDING_FRAME_FADE;
  const holdEnd = fadeInEnd + ENDING_FRAME_HOLD;
  if (age < fadeInEnd) {
    const k = Math.max(0, Math.min(1, age / fadeInEnd));
    return k * k * (3 - 2 * k);
  }
  if (age < holdEnd) return 1;

  const k = Math.max(0, Math.min(1, (age - holdEnd) / ENDING_FRAME_FADE));
  const eased = k * k * (3 - 2 * k);
  return 1 - eased;
}

/** Index of the frame currently visible (or about to fade in) at time `t`, else -1. */
export function endingFrameIndexAt(t: number): number {
  for (let i = ENDING_ART.length - 1; i >= 0; i--) {
    if (t >= endingFrameStart(i)) return i;
  }
  return -1;
}

/** Gentle Ken-Burns progress (0..1) for one visible frame (not its black gap). */
export function endingFrameZoomProgress(index: number, t: number): number {
  const u = Math.max(0, Math.min(1, (t - endingFrameStart(index)) / ENDING_FRAME_VISIBLE));
  return u * u * (3 - 2 * u);
}
