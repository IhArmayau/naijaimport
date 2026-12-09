import { tavily } from "@tavily/core";
import { getRealRate } from "./rates";
import { findRealAgents } from "./agents";

const client = tavily({ apiKey: process.env.TAVILY_API_KEY });

export function estimateWeight(product: string): number {
  const p = product.toLowerCase();
  if (p.includes("projector") || p.includes("fan")) return 1.5;
  if (p.includes("power bank") || p.includes("solar")) return 0.6;
  if (p.includes("hair") || p.includes("wig")) return 0.5;
  if (p.includes("ring light")) return 0.8;
  if (p.includes("earbud") || p.includes("airpod")) return 0.2;
  if (p.includes("speaker")) return 1.0;
  if (p.includes("watch")) return 0.3;
  if (p.includes("iphone") || p.includes("phone")) return 0.4;
  if (p.includes("abaya") || p.includes("cloth") || p.includes("dress")) return 0.8;
  if (p.includes("perfume")) return 0.5;
  return 0.8;
}

// BEST COUNTRY - Same logic as route.ts, so calculator + route agree
export function getBestCountry(product: string) {
  const s = product.toLowerCase();
  if (s.includes("iphone") || s.includes("phone") || s.includes("perfume") || s.includes("watch") || s.includes("gold")) return { country: "Dubai", reason: "iPhone / Perfume / Watches are cheapest in Dubai (Noon Dubai). Check Dubai first.", site: "Noon Dubai" };
  if (s.includes("abaya") || s.includes("dress") || s.includes("cloth") || s.includes("shoe") || s.includes("bag")) return { country: "Turkey", reason: "Clothes / Abaya / Shoes are cheapest in Turkey (Trendyol). Check Turkey first.", site: "Trendyol" };
  if (s.includes("wig") || s.includes("hair")) return { country: "India", reason: "Wigs / Hair are cheapest in India (IndiaMART). Check India first.", site: "IndiaMART" };
  if (s.includes("sneaker") || s.includes("nike") || s.includes("adidas")) return { country: "USA", reason: "Sneakers / Original brands are cheapest in USA.", site: "Amazon USA" };
  if (s.includes("thrift") || s.includes("bale") || s.includes("used")) return { country: "UK", reason: "Thrift / Bales are cheapest in UK.", site: "eBay UK" };
  return { country: "China", reason: "Earbuds / Gadgets / Electronics are cheapest in China (AliExpress / 1688). Check China first.", site: "AliExpress" };
}

// NO PRICE - We don't calculate total. Agent tells his price. User checks price himself.
// We keep weight only, so agent can calculate his own price.
export function calculateTotal(_factoryPriceNaira: number, weightKg: number) {
  return {
    factory: 0,
    shipping: 0,
    customs: 0,
    agentFee: 0,
    lagosToKano: 0,
    bankCharge: 0,
    total: 0,
    weightKg,
    note: "NO PRICE - User checks price himself on site. Agent tells his ONE TOTAL price.",
  };
}

function extractSpecsFromText(text: string) {
  const parts: string[] = [];
  if (/1080p|Full HD/i.test(text)) parts.push("1080p Full HD");
  else if (/720p/i.test(text)) parts.push("720p HD");
  else if (/4K/i.test(text)) parts.push("4K");
  const lum = text.match(/(\d{3,5})\s*lumens?/i);
  if (lum) parts.push(`${lum[1]} Lumens`);
  if (/wifi/i.test(text)) parts.push("WiFi");
  if (/bluetooth/i.test(text)) parts.push("Bluetooth");
  const mah = text.match(/(\d{4,5})\s*mAh/i);
  if (mah) parts.push(`${mah[1]}mAh`);
  if (/anc|noise cancelling/i.test(text)) parts.push("ANC");
  if (/human hair|virgin hair/i.test(text)) parts.push("Human Hair");
  return parts.join(" • ") || "Specs in description";
}

export async function getRealFactories(product: string, _cnyToNgn: number) {
  // Search for SPECS + PHOTOS + LINKS, NOT price
  const search: any = await client.search(`${product} 1688 AliExpress specs description`, {
    searchDepth: "advanced",
    includeDomains: ["1688.com", "detail.1688.com", "aliexpress.com"],
    maxResults: 5,
    includeAnswer: true,
    includeImages: true,
    includeImageDescriptions: true,
  });

  const images: string[] = Array.isArray(search.images)
    ? search.images.map((img: any) => img.url).filter((u: string) => u && u.startsWith("http"))
    : [];

  return search.results.slice(0, 3).map((r: any, i: number) => {
    const fullText = (r.title || "") + " " + (r.content || "");
    const yearsMatch = (r.content || "").match(/(\d+)\s*years?/i);
    const years = yearsMatch ? parseInt(yearsMatch[1]) : null;
    const specs = extractSpecsFromText(fullText);
    const cleanName = (r.title || `Factory ${i + 1}`).split("-")[0].split("|")[0].trim().substring(0, 60);
    return {
      name: cleanName,
      // NO PRICE - Frontend shows NO price
      factoryPrice: 0,
      yuanPrice: 0,
      moq: 1,
      rating: null,
      reviews: null,
      badge: years && years >= 5 ? "Gold Supplier" : "Factory",
      warranty: "Check on site",
      years,
      location: (r.content || "").match(/(Shenzhen|Guangzhou|Dongguan|Yiwu|Ningbo)[^,]{0,20}/i)?.[0] || "China",
      type: years && years >= 4 ? "Manufacturer" : "Check on site",
      link: r.url,
      snippet: (r.content || "").substring(0, 200),
      image: images[i] || images[0] || null,
      screenshot: r.url ? `https://image.thum.io/get/width/600/crop/600/${encodeURIComponent(r.url)}` : null,
      specs,
      // Links for user to check price himself
      aliExpressLink: `https://www.aliexpress.com/wholesale?SearchText=${encodeURIComponent(product)}`,
      agent1688Link: r.url && r.url.includes("1688.com") ? r.url : `https://s.1688.com/selloffer/offer_search.htm?keywords=${encodeURIComponent(product)}`,
    };
  });
}

// NO PRICE - Don't search Jumia price. User checks Jumia himself.
export async function getRealNigeriaPrice(_product: string) {
  return { kano: 0, lagos: 0, source: "NO PRICE - User checks Jumia himself" };
}

export async function calculateProduct(product: string) {
  const { cnyToNgn } = await getRealRate();
  const weightKg = estimateWeight(product);
  const bestCountry = getBestCountry(product);

  const [factories, agents] = await Promise.all([
    getRealFactories(product, cnyToNgn),
    findRealAgents(product),
  ]);

  // NO PRICE - calc is all 0, frontend ignores it
  const factoriesWithCalc = factories.map((f: any) => ({
    factory: f,
    calc: calculateTotal(0, weightKg),
    realImage: f.image || f.screenshot || null,
    aliExpressLink: f.aliExpressLink,
    agent1688Link: f.agent1688Link,
  }));

  return {
    product,
    factories: factoriesWithCalc,
    agents,
    // NO PRICE - All 0, frontend hides
    nigeria: { kano: 0, lagos: 0, lagosSource: "NO PRICE - User checks himself" },
    saveVsKano: 0,
    saveVsLagos: 0,
    shouldImport: true,
    rate: cnyToNgn,
    weightKg,
    bestCountry,
    hidePrices: true,
    source: "NaijaImport • No Price - Check Yourself • Trust + Exact Match",
    warning: "We don't show price. Prices change hourly with Tax + Shipping + New Shopper discount. Check live price yourself on AliExpress / Noon / Trendyol / Jumia before you pay anyone. Ask agent for his ONE TOTAL price.",
    howItWorks: "Find product on AliExpress / Noon / Trendyol, agent matches SAME by PHOTO on 1688, you confirm before agent buys.",
  };
}
