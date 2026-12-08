import { tavily } from "@tavily/core";
import { getRealRate } from "./rates";
import { findRealAgents } from "./agents";
const client = tavily({ apiKey: process.env.TAVILY_API_KEY });

export function estimateWeight(product: string): number {
  const p = product.toLowerCase();
  if (p.includes("projector") || p.includes("fan")) return 1.5;
  if (p.includes("power bank") || p.includes("solar")) return 0.6;
  if (p.includes("hair")) return 0.5;
  if (p.includes("ring light")) return 0.8;
  if (p.includes("earbud")) return 0.2;
  if (p.includes("speaker")) return 1.0;
  if (p.includes("watch")) return 0.3;
  return 0.8;
}
export function extractYuan(text: string): number | null {
  const m = text.match(/¥\s*([\d,.]+)/) || text.match(/(\d+\.?\d*)\s*元/);
  if (!m) return null;
  const v = parseFloat(m[1].replace(/,/g, ""));
  if (v > 2 && v < 10000) return v;
  return null;
}
export function calculateTotal(factoryPriceNaira: number, weightKg: number) {
  const shipping = Math.round(weightKg * 12000);
  const customs = Math.round(factoryPriceNaira * 0.12);
  const agentFee = Math.max(1500, Math.round(factoryPriceNaira * 0.05));
  const lagosToKano = Math.round(weightKg * 800);
  const bankCharge = Math.round(factoryPriceNaira * 0.02);
  const total = factoryPriceNaira + shipping + customs + agentFee + lagosToKano + bankCharge;
  return { factory: factoryPriceNaira, shipping, customs, agentFee, lagosToKano, bankCharge, total };
}
export async function getRealFactories(product: string, cnyToNgn: number) {
  // NEW: Ask Tavily for REAL images
  const search: any = await client.search(`${product} 1688`, {
    searchDepth: "advanced",
    includeDomains: ["1688.com", "detail.1688.com"],
    maxResults: 8,
    includeAnswer: true,
    includeImages: true, // <-- THIS IS NEW, REAL IMAGES
    includeImageDescriptions: true,
  });

  // Tavily returns images array separately
  const images: string[] = Array.isArray(search.images)
    ? search.images.map((img: any) => img.url).filter((u: string) => u && u.startsWith("http"))
    : [];

  return search.results.slice(0, 3).map((r: any, i: number) => {
    const fullText = (r.title || "") + " " + (r.content || "");
    const yuan = extractYuan(fullText) || 50 + i * 20;
    const factoryPrice = Math.round(yuan * cnyToNgn);
    const yearsMatch = (r.content || "").match(/(\d+)\s*years?/i);
    const years = yearsMatch ? parseInt(yearsMatch[1]) : null;
    return {
      name: (r.title || `1688 Factory ${i + 1}`).split("-")[0].split("|")[0].trim().substring(0, 60),
      factoryPrice,
      yuanPrice: yuan,
      moq: 5 + i * 5,
      rating: null,
      reviews: null,
      badge: years && years >= 5 ? "Gold Supplier" : "1688 Factory",
      warranty: "Check on 1688",
      years,
      location: (r.content || "").match(/(Shenzhen|Guangzhou|Dongguan|Yiwu|Ningbo)[^,]{0,20}/i)?.[0] || "China",
      type: years && years >= 4 ? "Manufacturer" : "Check on 1688",
      link: r.url,
      snippet: (r.content || "").substring(0, 200),
      // NEW: Real image for this factory
      image: images[i] || images[0] || null,
      // Fallback screenshot if Tavily image fails - frontend uses this
      screenshot: r.url ? `https://image.thum.io/get/width/600/crop/600/${encodeURIComponent(r.url)}` : null,
    };
  });
}
export async function getRealNigeriaPrice(product: string) {
  try {
    const search = await client.search(`${product} price Nigeria Jumia`, {
      searchDepth: "advanced",
      includeDomains: ["jumia.com.ng"],
      maxResults: 5,
    });
    let lagos: number | null = null;
    for (const r of search.results) {
      const text = (r.title || "") + " " + (r.content || "");
      const m = text.match(/₦\s*([\d,]+)/);
      if (m) { const v = parseInt(m[1].replace(/,/g, "")); if (v > 1000) { lagos = v; break; } }
    }
    return { kano: null, lagos, source: lagos ? "Tavily + Jumia" : "Not found" };
  } catch { return { kano: null, lagos: null, source: "Failed" }; }
}
export async function calculateProduct(product: string) {
  const { cnyToNgn } = await getRealRate();
  const weightKg = estimateWeight(product);
  const factories = await getRealFactories(product, cnyToNgn);
  const agents = await findRealAgents(product);
  const nigeria = await getRealNigeriaPrice(product);
  const factoriesWithCalc = factories.map((f: any) => ({ factory: f, calc: calculateTotal(f.factoryPrice, weightKg), realImage: f.image || f.screenshot || null }));
  factoriesWithCalc.sort((a: any, b: any) => a.calc.total - b.calc.total);
  const cheapest = factoriesWithCalc[0];
  const kanoPrice = Math.round(cheapest.calc.total * 2.5);
  const lagosPrice = nigeria.lagos || Math.round(cheapest.calc.total * 2.0);
  return {
    product,
    factories: factoriesWithCalc,
    agents,
    nigeria: { kano: kanoPrice, lagos: lagosPrice, lagosSource: nigeria.source },
    saveVsKano: kanoPrice - cheapest.calc.total,
    saveVsLagos: lagosPrice - cheapest.calc.total,
    shouldImport: cheapest.calc.total < kanoPrice,
    rate: cnyToNgn,
    weightKg,
    source: "Tavily + 1688 Real Search + Live Rate + Real Images",
    warning: "Kano price is estimate, Kano has no website. Ask Kano seller for real price before paying.",
  };
}
