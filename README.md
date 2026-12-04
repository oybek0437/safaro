<p align="center">
  <img src="public/logo-wide.png" alt="Safaro — Discover Central Asia" width="420" />
</p>

# Safaro

[O'zbekcha](#ozbekcha) · [English](#english)

---

## O'zbekcha

### Loyiha haqida

**Safaro** — O'zbekistonga keladigan sayyohlar uchun mobil qurilmaga moslashtirilgan web-ilova. Ekranning pastidagi menyuda 5 bo'lim bor:

| Bo'lim | Nima qiladi |
| --- | --- |
| **Reja** | Shahar, kunlar soni, byudjet va qiziqishlarni tanlaysiz. Ilova Ekonom va Qimmatroq ikki variantda kunma-kun marshrut tuzadi va xarajatlarni toifalarga bo'lib ko'rsatadi. Rejani nusxalash, ulashish mumkin, oxirgi reja qurilmada saqlanadi. |
| **Xarita** | Leaflet + OpenStreetMap xaritasi: 6 ta shahar va har birida 6 ta asosiy joy. Audio gid va Google Maps havolalari bor. |
| **Tarjimon** | 6 til, ovozli kiritish (Web Speech API), "Eshitish" tugmasi va 14 ta tayyor sayohat iborasi. |
| **Ovqat** | Shahar, daraja va tur bo'yicha 5 ta tavsiya. |
| **Yashash** | Mehmonxona yoki mehmon uyi bo'yicha 5 ta tavsiya, narxi bir tun uchun. |

Qo'shimcha imkoniyatlar:
- 6 interfeys tili: uz, en, ru, ko, fr, de;
- qorong'i rejim;
- valyuta USD / UZS / KRW. Kurs O'zbekiston Markaziy banki API'sidan olinadi va 12 soat keshlanadi;
- 6 tilda audio gid (speechSynthesis).

> AI hozircha ulanmagan. "Aqlli" deb ko'rsatilgan barcha funksiyalar `data/` papkasidagi namuna ma'lumotlar bilan ishlaydi. Pastdagi "AI'ni qanday ulash" bo'limiga qarang.

**Texnologiyalar:** Next.js 16 (App Router), TypeScript, Tailwind CSS 4, Leaflet / react-leaflet, lucide-react.

### Lokal ishga tushirish

Node.js 20.9 yoki undan yangi versiya kerak.

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint
npm run build && npm start
```

API kalit yoki `.env` fayl kerak emas.

### Deploy (Vercel)

Repo Vercel loyihasiga ulangan, shuning uchun `main` branch'ga qilingan har bir push avtomatik deploy bo'ladi. Qo'lda deploy qilish uchun:

```bash
npx vercel login
npx vercel link
npx vercel --prod
```

### Loyiha tuzilmasi

```
app/              sahifalar (plan, map, translate, food, stay) va /api/rates
components/       UI komponentlar
data/             namuna ma'lumotlar (cities.ts, cities/*.ts, food.ts, stay.ts, ...)
lib/ai/           AI qatlami: types.ts (interfeyslar), mock.ts, index.ts
lib/              i18n, valyuta, nutq (speech), tema, localStorage
messages/*.json   interfeys matnlari (6 til)
```

**Yangi shahar qo'shish:** `data/cities/<id>.ts` faylini yarating, `data/types.ts` dagi `CITY_IDS` ga id qo'shing va uni `data/cities.ts` ga import qiling.

### AI'ni qanday ulash

UI faqat `@/lib/ai` orqali ishlaydi. Shu modul `AIProvider` interfeysini (`lib/ai/types.ts`) eksport qiladi, uning 5 ta funksiyasi bor:

- `generatePlan`
- `translate`
- `getAudioGuide`
- `getFoodPlaces`
- `getStayPlaces`

Haqiqiy AI'ni ulash uchun:

1. **Server route yarating.** API kalit brauzerga tushmasligi uchun so'rovlar serverda bajarilishi kerak. Masalan, `app/api/ai/[fn]/route.ts` yarating. U `process.env.AI_API_KEY` ni o'qiydi, AI provayderingizni chaqiradi va `lib/ai/types.ts` dagi turlarga mos JSON qaytaradi.
2. **Yangi implementatsiya yozing.** Masalan, `lib/ai/remote.ts`:
   ```ts
   import type { AIProvider } from "./types";
   const call = async <T>(fn: string, body: unknown): Promise<T> => {
     const res = await fetch(`/api/ai/${fn}`, { method: "POST", body: JSON.stringify(body) });
     if (!res.ok) throw new Error(`AI ${fn} failed`);
     return res.json();
   };
   export const remoteProvider: AIProvider = {
     isMock: false,
     generatePlan: (r) => call("generatePlan", r),
     translate: (r) => call("translate", r),
     getAudioGuide: (r) => call("getAudioGuide", r),
     getFoodPlaces: (r) => call("getFoodPlaces", r),
     getStayPlaces: (r) => call("getStayPlaces", r),
   };
   ```
3. **Provayderni almashtiring.** `lib/ai/index.ts` da bitta qatorni o'zgartiring: `export const ai: AIProvider = remoteProvider;`
4. **Kalitni qo'shing.** Lokal ishlash uchun `.env.local` ga, production uchun Vercel → Settings → Environment Variables'ga qo'shing. `.env*` fayllari git'ga tushmaydi.

Matn maydonlari `string | L10n` turida. Haqiqiy AI so'rovdagi `locale` tilida oddiy `string` qaytarishi kifoya. Mock esa 6 tilni birdaniga qaytaradi.

Tarjimon AI ulanguncha "AI tarjimon tez orada ulanadi" xabarini ko'rsatadi, tayyor iboralar esa to'liq ishlaydi. Reja ustidagi "Namuna reja — AI tez orada" belgisi `source: "mock"` bo'lganda chiqadi.

> Narxlar taxminiy. Narx va ish vaqtini joyida tekshiring.

---

## English

### What is it

**Safaro** is a mobile-first web app for travellers in Uzbekistan. A bottom menu gives access to 5 sections:

| Section | What it does |
| --- | --- |
| **Plan** | Choose a city, number of days, budget and interests. The app builds a day-by-day route in two options (Budget and Comfort) and shows the cost breakdown and whether the plan fits your budget. You can copy or share a plan, and the last plan is saved on the device. |
| **Map** | Leaflet + OpenStreetMap with 6 cities and 6 key sights in each. Includes audio guide and Google Maps links. |
| **Translator** | 6 languages, voice input (Web Speech API), a "Listen" button and 14 ready travel phrases. |
| **Food** | 5 suggestions filtered by city, level and type. |
| **Stay** | 5 hotel or guesthouse suggestions, priced per night. |

Also included:
- 6 interface languages: uz, en, ru, ko, fr, de;
- dark mode;
- USD / UZS / KRW currencies, with rates from the Central Bank of Uzbekistan cached for 12 hours;
- audio guides in 6 languages (speechSynthesis).

> No AI is connected yet. Every "smart" feature runs on sample data from `data/`. See "Connecting AI" below.

**Stack:** Next.js 16 (App Router), TypeScript, Tailwind CSS 4, Leaflet / react-leaflet, lucide-react.

### Run locally

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint
npm run build && npm start
```

No API keys or `.env` file are needed.

### Deploy (Vercel)

The repo is connected to a Vercel project, so every push to `main` deploys automatically. To deploy manually:

```bash
npx vercel login
npx vercel link
npx vercel --prod
```

### Project layout

```
app/              pages (plan, map, translate, food, stay) and /api/rates
components/       UI components
data/             sample data (cities.ts, cities/*.ts, food.ts, stay.ts, ...)
lib/ai/           AI layer: types.ts (interfaces), mock.ts, index.ts
lib/              i18n, currency, speech, theme, localStorage helpers
messages/*.json   UI strings (6 languages)
```

**Adding a city:** create `data/cities/<id>.ts`, add the id to `CITY_IDS` in `data/types.ts`, and import it in `data/cities.ts`.

### Connecting AI

The UI talks only to `@/lib/ai`. That module exports an `AIProvider` (defined in `lib/ai/types.ts`) with 5 functions:

- `generatePlan`
- `translate`
- `getAudioGuide`
- `getFoodPlaces`
- `getStayPlaces`

To connect a real AI:

1. **Add a server route.** Calls must run on the server so the API key never reaches the browser. For example, create `app/api/ai/[fn]/route.ts`. It reads `process.env.AI_API_KEY`, calls your AI provider, and returns JSON matching the types in `lib/ai/types.ts`.
2. **Write a new implementation**, e.g. `lib/ai/remote.ts`, that implements `AIProvider` by calling that route (see the Uzbek section above for a full example).
3. **Switch the provider.** In `lib/ai/index.ts`, change one line: `export const ai: AIProvider = remoteProvider;`
4. **Add the key.** Put it in `.env.local` for local work and in Vercel → Settings → Environment Variables for production. `.env*` files are git-ignored.

Text fields are typed `string | L10n`. A real AI can simply return a `string` in the request's `locale`; the mock returns all 6 languages at once.

Until AI is connected, the translator shows "AI translator coming soon" and the ready phrases work fully. The "Sample plan — AI coming soon" badge on plans appears while `source: "mock"`.

> Prices are approximate. Check prices and opening hours on site.
