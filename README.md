<p align="center">
  <img src="public/logo-wide.png" alt="Safaro — Discover Central Asia" width="420" />
</p>

# Safaro

[Özbekça](#özbekça) · [English](#english)

---

## Özbekça

### Loyiha haqida

**Safaro** — Özbekistonga keladigan sayyohlar uçun mobil qurilmaga moslaştirilgan web-ilova. Ekranning pastidagi menyuda 5 bölim bor:

| Bölim | Nima qiladi |
| --- | --- |
| **Reja** | Şahar, kunlar soni, byudjet va qiziqişlarni tanlaysiz. Ilova Ekonom va Qimmatroq ikki variantda kunma-kun marşrut tuzadi va xarajatlarni toifalarga bölib körsatadi. Rejani nusxalaş, ulaşiş mumkin, oxirgi reja qurilmada saqlanadi. |
| **Xarita** | Leaflet + OpenStreetMap xaritasi: 6 ta şahar va har birida 6 ta asosiy joy. Audio gid va Google Maps havolalari bor. |
| **Tarjimon** | 6 til, ovozli kiritiş (Web Speech API), "Eşitiş" tugmasi va 14 ta tayyor sayohat iborasi. |
| **Ovqat** | Şahar, daraja va tur böyiça 5 ta tavsiya. |
| **Yaşaş** | Mehmonxona yoki mehmon uyi böyiça 5 ta tavsiya, narxi bir tun uçun. |

Sayt kompyuter ekraniga möljallangan qism ham bor:

| Sahifa | Nima bor |
| --- | --- |
| `/` | Bosh sahifa: katta slayd-şou, "Nima qilmoqçisiz?" tanlovi, Top 10, maşhur joylar, taomlar, bozorlar, zamonaviy Özbekiston, maşhur şaxslar, Markaziy Osiyo |
| `/regions` | Qayerga boriş: 11 hudud, faoliyat böyiça filtr, xarita va "hudud × faoliyat" jadvali |
| `/top10` | Top 10 röyxatlar: qilinadigan işlar, joylar, taomlar, mehmonxonalar, arzon yaşaş joylari, bozorlar |
| `/places`, `/cuisine`, `/hotels`, `/people` | Barça tarixiy joylar, taomlar va restoranlar, mehmonxonalar, maşhur şaxslar va ularning haykallari |
| `/central-asia` | Qozoğiston, Qirğiziston, Tojikiston, Turkmaniston — tez kunda |

Hudud qöllanmasi mamlakatga boğlanmagan şablon (`data/guide.types.ts`). Yangi davlat qöşiş uçun `data/guides/<id>.ts` faylini yozib, `data/guides/index.ts` ga qöşiş kifoya. Rasmlar Wikimedia Commons'dan erkin litsenziya bilan olingan, mualliflar `/credits` sahifasida.

Qöşimça imkoniyatlar:
- 6 interfeys tili: uz, en, ru, ko, fr, de;
- qoronği rejim;
- valyuta USD / UZS / KRW. Kurs Özbekiston Markaziy banki API'sidan olinadi va 12 soat keşlanadi;
- 6 tilda audio gid (speechSynthesis).

> AI hozirça ulanmagan. "Aqlli" deb körsatilgan barça funksiyalar `data/` papkasidagi namuna ma'lumotlar bilan işlaydi. Pastdagi "AI'ni qanday ulaş" bölimiga qarang.

**Texnologiyalar:** Next.js 16 (App Router), TypeScript, Tailwind CSS 4, Leaflet / react-leaflet, lucide-react.

### Lokal işga tuşiriş

Node.js 20.9 yoki undan yangi versiya kerak.

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint
npm run build && npm start
```

API kalit yoki `.env` fayl kerak emas.

### Deploy (Vercel)

Repo Vercel loyihasiga ulangan, şuning uçun `main` branch'ga qilingan har bir push avtomatik deploy böladi. Qölda deploy qiliş uçun:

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

**Yangi şahar qöşiş:** `data/cities/<id>.ts` faylini yarating, `data/types.ts` dagi `CITY_IDS` ga id qöşing va uni `data/cities.ts` ga import qiling.

### AI'ni qanday ulaş

UI faqat `@/lib/ai` orqali işlaydi. Şu modul `AIProvider` interfeysini (`lib/ai/types.ts`) eksport qiladi, uning 5 ta funksiyasi bor:

- `generatePlan`
- `translate`
- `getAudioGuide`
- `getFoodPlaces`
- `getStayPlaces`

Haqiqiy AI'ni ulaş uçun:

1. **Server route yarating.** API kalit brauzerga tuşmasligi uçun sörovlar serverda bajarilişi kerak. Masalan, `app/api/ai/[fn]/route.ts` yarating. U `process.env.AI_API_KEY` ni öqiydi, AI provayderingizni çaqiradi va `lib/ai/types.ts` dagi turlarga mos JSON qaytaradi.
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
3. **Provayderni almaştiring.** `lib/ai/index.ts` da bitta qatorni özgartiring: `export const ai: AIProvider = remoteProvider;`
4. **Kalitni qöşing.** Lokal işlaş uçun `.env.local` ga, production uçun Vercel → Settings → Environment Variables'ga qöşing. `.env*` fayllari git'ga tuşmaydi.

Matn maydonlari `string | L10n` turida. Haqiqiy AI sörovdagi `locale` tilida oddiy `string` qaytarişi kifoya. Mock esa 6 tilni birdaniga qaytaradi.

Tarjimon AI ulangunça "AI tarjimon tez orada ulanadi" xabarini körsatadi, tayyor iboralar esa töliq işlaydi. Reja ustidagi "Namuna reja — AI tez orada" belgisi `source: "mock"` bölganda çiqadi.

> Narxlar taxminiy. Narx va iş vaqtini joyida tekşiring.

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

There is also a desktop-first website:

| Page | What's there |
| --- | --- |
| `/` | Home: full-screen slideshow, "What do you want to do?" finder, Top 10, landmarks, dishes, bazaars, modern Uzbekistan, famous people, Central Asia |
| `/regions` | Where to go: 11 regions, activity filter, map and a region × activity table |
| `/top10` | Top 10 lists: things to do, places, dishes, hotels, budget stays, bazaars |
| `/places`, `/cuisine`, `/hotels`, `/people` | All sights, dishes & restaurants, hotels, famous people and where their monuments are |
| `/central-asia` | Kazakhstan, Kyrgyzstan, Tajikistan, Turkmenistan — coming soon |

The regional guide is a country-agnostic template (`data/guide.types.ts`). To add a country, write `data/guides/<id>.ts` and register it in `data/guides/index.ts`. Photos come from Wikimedia Commons under free licences; authors are listed at `/credits`.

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
