import { NextResponse, connection } from "next/server";
import { cacheLife } from "next/cache";

const CBU_URL = "https://cbu.uz/uz/arkhiv-kursov-valyut/json/";
const TWELVE_HOURS = 60 * 60 * 12;

interface CbuRate {
  Ccy: string;
  Rate: string;
  Nominal: string;
  Date: string;
}

interface Rates {
  usd: number;
  krw: number;
  date: string | null;
  approximate: boolean;
}

const FALLBACK: Rates = { usd: 12600, krw: 9, date: null, approximate: true };

/**
 * Fetches USD and KRW rates (UZS per unit) from the Central Bank of
 * Uzbekistan. Successful results are cached for 12 hours; failures throw,
 * so they are never cached.
 */
async function getCbuRates(): Promise<Rates> {
  "use cache";
  cacheLife({ stale: 3600, revalidate: TWELVE_HOURS, expire: TWELVE_HOURS * 2 });

  const res = await fetch(CBU_URL, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`CBU ${res.status}`);
  const list = (await res.json()) as CbuRate[];
  const pick = (ccy: string) => {
    const r = list.find((x) => x.Ccy === ccy);
    if (!r) throw new Error(`missing ${ccy}`);
    const rate = parseFloat(r.Rate) / (parseFloat(r.Nominal) || 1);
    if (!Number.isFinite(rate) || rate <= 0) throw new Error(`bad ${ccy}`);
    return { rate, date: r.Date };
  };
  const usd = pick("USD");
  const krw = pick("KRW");
  return { usd: usd.rate, krw: krw.rate, date: usd.date, approximate: false };
}

export async function GET() {
  // Always run at request time; the CBU data itself is cached above.
  await connection();
  try {
    const rates = await getCbuRates();
    return NextResponse.json(rates, {
      headers: { "Cache-Control": "public, max-age=3600" },
    });
  } catch {
    return NextResponse.json(FALLBACK, {
      headers: { "Cache-Control": "no-store" },
    });
  }
}
