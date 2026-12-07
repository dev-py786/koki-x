# آخرین کوک | The Last Wind

یک بازی سکویی و معمایی دوبعدی با فضای استیم‌پانک، ساخته‌شده با TypeScript، React، Canvas و Capacitor.

## اجرا و توسعه

نیازمندی‌ها: Node.js 22+؛ برای اندروید Java 21 و Android SDK.

```bash
npm install
npm run lint
npm test
npm run build
```

برای ساخت اندروید:

```bash
npx cap sync android
cd android
./gradlew assembleDebug
```

## مستندات

- [برنامهٔ کامل نهایی‌سازی و معیارهای پذیرش](GAME_QUALITY_PLAN.md)
- [چک‌لیست QA و تست دستی پیش از انتشار](QA_CHECKLIST.md)
- [بازبینی طراحی شش فصل و پیشنهادهای گیم‌پلی](LEVEL_DESIGN_REVIEW.md)

این مخزن نسخهٔ مستقل نهایی‌سازی بازی است. مخازن قبلی صرفاً مرجع بوده‌اند و در این پروژه تغییر داده نمی‌شوند.
