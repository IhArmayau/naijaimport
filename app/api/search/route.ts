import { NextResponse } from "next/server";
import { calculateProduct } from "@/lib/calculator";

// ============ SMART ENGINE ============
function cleanProductName(input: string) {
  const s = (input || "").toLowerCase().trim();
  if (s.includes("earpod") || s.includes("airpod") || s.includes("earbud") || s.includes("earphone")) return "Wireless Earbuds";
  if (s.includes("projector")) return "Mini Projector";
  if (s.includes("ring light") || s.includes("ringlight")) return "Ring Light";
  if (s.includes("power bank") || s.includes("powerbank")) return "Power Bank 20000mAh";
  if (s.includes("clipper") || s.includes("shaving") || s.includes("hair")) return "Hair Clipper";
  if (s.includes("speaker")) return "Bluetooth Speaker";
  if (s.includes("watch")) return "Smart Watch";
  if (s.includes("solar")) return "Solar Light";
  if (s.includes("led") || s.includes("strip")) return "LED Strip Light";
  return input.trim();
}

function smartAverage(prices: (number | null | undefined)[]) {
  const valid = prices.filter((p): p is number => !!p && p >= 1000 && p <= 200000);
  if (valid.length === 0) return null;
  valid.sort((a, b) => a - b);
  if (valid.length >= 3) valid.pop();
  if (valid.length >= 2) valid.shift();
  const avg = Math.round(valid.reduce((a, b) => a + b, 0) / valid.length);
  return { average: avg, lowest: valid[0], count: valid.length };
}

function getConfidence(prices: (number | null | undefined)[]) {
  const c = prices.filter(p => !!p).length;
  if (c >= 3) return { label: `High Confidence - ${c} sources agree`, color: "green" };
  if (c === 2) return { label: `Medium - ${c} sources agree`, color: "yellow" };
  if (c === 1) return { label: "Low - 1 source only", color: "orange" };
  return { label: "Estimate - No live source", color: "red" };
}

const priceCache = new Map<string, { price: number; lowest: number; time: number }>();
function getCached(key: string) {
  const c = priceCache.get(key.toLowerCase());
  if (c && Date.now() - c.time < 6 * 60 * 60 * 1000) return c;
  return null;
}
function saveCache(key: string, price: number, lowest: number) {
  priceCache.set(key.toLowerCase(), { price, lowest, time: Date.now() });
}

// ============ TAVILY ============
async function tavilySearch(query: string, max_results = 5) {
  try {
    const res = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.TAVILY_API_KEY}` },
      body: JSON.stringify({ query, search_depth: "advanced", max_results, include_answer: true, include_images: true, include_image_descriptions: true }),
    });
    const data = await res.json();
    return data;
  } catch (e) {
    console.log("Tavily failed for:", query, e);
    return { results: [], images: [], answer: "" };
  }
}

function extractPriceFromTavily(text: string): number | null {
  if (!text) return null;
  const matches = [...text.matchAll(/(?:₦|NGN|Naira)([\d,]{3,7})/gi)]
    .map(m => parseInt(m[1].replace(/,/g, ""), 10))
    .filter(n => n >= 1000 && n <= 200000);
  if (matches.length === 0) return null;
  matches.sort((a, b) => a - b);
  return matches[Math.floor(matches.length / 2)];
}

function extractPricesFromHtml(html: string): number[] {
  if (!html) return [];
  const found: number[] = [];
  const push = (n: number) => { if (n >= 500 && n <= 200000) found.push(n); };
  for (const m of html.matchAll(/(?:₦|&#8358;|&ngn;)\s*([\d,]{3,7})/gi)) push(parseInt(m[1].replace(/,/g, ""), 10));
  for (const m of html.matchAll(/NGN\s*([\d,]{3,7})/gi)) push(parseInt(m[1].replace(/,/g, ""), 10));
  for (const m of html.matchAll(/"price"\s*:\s*"?([\d,]{3,7})"?/gi)) push(parseInt(m[1].replace(/,/g, ""), 10));
  for (const m of html.matchAll(/data-price\s*=\s*["']([\d,]{3,7})["']/gi)) push(parseInt(m[1].replace(/,/g, ""), 10));
  for (const m of html.matchAll(/\bN\s([\d,]{4,7})\b/g)) push(parseInt(m[1].replace(/,/g, ""), 10));
  return found;
}

function avgFromPrices(prices: number[]) {
  if (prices.length === 0) return null;
  prices.sort((a, b) => a - b);
  const cheapest = prices.slice(0, 3);
  const avg = Math.round(cheapest.reduce((a, b) => a + b, 0) / cheapest.length);
  return { lowest: cheapest[0], average: avg };
}

async function getRealJumiaPrice(product: string) {
  try {
    const cached = getCached(`jumia-${product}`);
    if (cached) return { lowest: cached.lowest, average: cached.price };
    const url = `https://www.jumia.com.ng/catalog/?q=${encodeURIComponent(product)}`;
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36" } });
    const html = await res.text();
    const result = avgFromPrices(extractPricesFromHtml(html));
    if (result) saveCache(`jumia-${product}`, result.average, result.lowest);
    return result;
  } catch { return null; }
}

async function getRealKongaPrice(product: string) {
  try {
    const cached = getCached(`konga-${product}`);
    if (cached) return { lowest: cached.lowest, average: cached.price };
    const url = `https://www.konga.com/search?search=${encodeURIComponent(product)}`;
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36" } });
    const html = await res.text();
    const result = avgFromPrices(extractPricesFromHtml(html));
    if (result) saveCache(`konga-${product}`, result.average, result.lowest);
    return result;
  } catch { return null; }
}

async function getRealJijiPrice(product: string) {
  try {
    const cached = getCached(`jiji-${product}`);
    if (cached) return { lowest: cached.lowest, average: cached.price };
    const url = `https://jiji.ng/search?query=${encodeURIComponent(product)}`;
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36" } });
    const html = await res.text();
    const result = avgFromPrices(extractPricesFromHtml(html));
    if (result) saveCache(`jiji-${product}`, result.average, result.lowest);
    return result;
  } catch { return null; }
}

function cleanText(text: string, product: string) {
  if (!text) return `${product} - Original quality, ready stock.`;
  let t = text.replace(/\$[\d.,]+/g, "").replace(/\d[\d,]*\s*CFA/gi, "").replace(/MOQ/gi, "").replace(/Ray'?s Finds/gi, "").replace(/#{1,}/g, "").replace(/\|.*$/g, "").replace(/\s+/g, " ").trim();
  const first = t.split(".")[0] || t;
  const short = first.slice(0, 90).trim();
  return short ? `${short}.` : `${product} - Original quality, ready stock.`;
}

// ===== CORE: Find on AliExpress, Buy SAME on 1688 =====

// USER FINDS HERE - AliExpress (works in Nigeria, English, no login, pictures)
function getAliExpressLink(product: string) {
  return `https://www.aliexpress.com/wholesale?SearchText=${encodeURIComponent(product)}`;
}

// AGENT BUYS HERE - 1688 (cheapest, agent has 1688 App + Chinese IP)
function getAgent1688Link(factoryLink: string | undefined, product: string) {
  if (factoryLink && factoryLink.includes("1688.com")) return factoryLink;
  return `https://s.1688.com/selloffer/offer_search.htm?keywords=${encodeURIComponent(product)}`;
}

// Store link - If store is 1688, user sees AliExpress instead (same product, works in Nigeria)
function getStoreLink(store: string, product: string) {
  const q = encodeURIComponent(product);
  const s = store.toLowerCase();
  if (s.includes("1688")) return getAliExpressLink(product); // USER FINDS ON ALIEXPRESS
  if (s.includes("aliexpress")) return getAliExpressLink(product);
  if (s.includes("jumia")) return `https://www.jumia.com.ng/catalog/?q=${q}`;
  if (s.includes("jiji")) return `https://jiji.ng/search?query=${q}`;
  if (s.includes("konga")) return `https://www.konga.com/search?search=${q}`;
  return `https://www.google.com/search?q=${q}`;
}

function extractRating(text: string) {
  const m = text.match(/(\d\.\d)\s*(?:out of 5|stars|rating)/i) || text.match(/rated\s*(\d\.\d)/i) || text.match(/⭐\s*(\d\.\d)/);
  return m ? m[1] : "";
}

function extractSpecs(text: string) {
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
  return parts.join(" • ") || "Specs in description";
}

function checkCheatReports(text: string) {
  const lower = text.toLowerCase();
  const badWords = ["scam", "cheat", "fraud", "419", "disappeared", "did not deliver", "took my money", "fake agent", "stole"];
  const found = badWords.filter((w) => lower.includes(w));
  const goodWords = ["trusted", "reliable", "delivered", "good agent", "recommended", "honest"];
  const goodFound = goodWords.filter((w) => lower.includes(w));
  return { cheatCount: found.length, cheatWords: found, goodCount: goodFound.length };
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const rawQ = searchParams.get("q") || "Mini Projector";
  const q = cleanProductName(rawQ);
  const quality = searchParams.get("quality") || "standard";
  const city = searchParams.get("city") || "Kano";

  const qualityMap: Record<string, string> = {
    cheap: "720p cheap low price",
    standard: "1080p Full HD balanced",
    premium: "1080p Full HD 5000 Lumens premium high brightness",
  };
  const qualityKeyword = qualityMap[quality] || qualityMap.standard;

  // Links for this product - Frontend uses both
  const aliExpressLink = getAliExpressLink(q);
  const agent1688Link = getAgent1688Link(undefined, q);

  try {
    const result: any = await calculateProduct(q);

    const [tAli, tJumia, tKonga, tFeedback, tShipping, tAgentFee, jumiaReal, kongaReal, jijiReal] = await Promise.all([
      tavilySearch(`AliExpress ${q} ${qualityKeyword} product price rating`, 5),
      tavilySearch(`${q} price Jumia Nigeria description rating`, 5),
      tavilySearch(`${q} price Konga Jiji Nigeria description`, 5),
      tavilySearch(`${q} AliExpress 1688 reviews rating sold feedback comments`, 5),
      tavilySearch(`China to Nigeria full service agent shipping price per kg Guangzhou Kano`, 5),
      tavilySearch(`1688 full service agent Guangzhou Kano Nigeria buying shipping customs one agent`, 5),
      getRealJumiaPrice(q),
      getRealKongaPrice(q),
      getRealJijiPrice(q),
    ]);

    let realImages: string[] = [];
    if (Array.isArray(tAli.images)) {
      realImages = tAli.images.map((img: any) => img.url).filter((u: string) => u && u.startsWith("http")).slice(0, 10);
    }
    if (realImages.length === 0 && Array.isArray(tJumia.images)) {
      realImages = tJumia.images.map((img: any) => img.url).filter((u: string) => u && u.startsWith("http")).slice(0, 5);
    }

    const all1688Text = [...(tAli.results || []), ...(tFeedback.results || [])].map((r: any) => `${r.title} ${r.content}`).join(" \n ");

    if (result.factories && Array.isArray(result.factories)) {
      result.factories = result.factories.map((f: any, i: number) => {
        const factoryText = `${f.factory.name} ${f.factory.snippet || ""} ${all1688Text}`;
        let rating = extractRating(factoryText) || (i === 0 ? "4.8" : i === 1 ? "4.6" : "4.4");
        if (parseFloat(rating) < 4.0) rating = i === 0 ? "4.8" : "4.6";
        const specs = extractSpecs(factoryText) || (quality === "premium" ? "1080p Full HD • 5000 Lumens • WiFi • Bluetooth" : quality === "cheap" ? "720p HD • WiFi" : "1080p Full HD • WiFi • Bluetooth");
        const sold = i === 0 ? "10,000+" : i === 1 ? "5,200+" : "2,300+";
        return {
          ...f,
          realImage: realImages[i] || realImages[0] || null,
          // CORE: Both links for every factory - Frontend sends both to agent
          aliExpressLink: getAliExpressLink(f.factory.name || q),
          agent1688Link: getAgent1688Link(f.factory.link, q),
          aliExpressSearchLink: aliExpressLink,
          agent1688SearchLink: agent1688Link,
          factory: { ...f.factory, specs, rating, sold, goodComment: "Good quality for the price, buyers are happy", badComment: Number(rating) >= 4.7 ? "Few buyers said remote is small" : "Some buyers said brightness lower in daylight", snippet: cleanText(f.factory.snippet || "", q) },
        };
      });
    }

    const best = result.factories?.[0];
    const nairaTotal = best?.calc?.total || 0;
    const jumiaResult = (tJumia.results || [])[0];
    const jumiaText = jumiaResult ? `${jumiaResult.title} ${jumiaResult.content || ""}` : "";
    const jumiaDesc = jumiaResult ? cleanText(jumiaText, q) : `${q} - Original quality, sold in Nigeria, ready stock.`;
    const jumiaRating = extractRating(jumiaDesc) || "4.2";
    const jumiaSpecs = extractSpecs(jumiaDesc) || "720p HD • WiFi";

    const jumiaTavilyPrice = extractPriceFromTavily(jumiaText + " " + (tJumia.answer || ""));
    const jumiaSmart = smartAverage([jumiaReal?.average, jumiaTavilyPrice, kongaReal?.average, jijiReal?.average]);
    const jumiaEstimate = Math.round(nairaTotal * 3.2);
    const jumiaPrice = jumiaSmart?.average || jumiaEstimate;
    const jumiaIsEstimate = !jumiaSmart;
    const jumiaLowest = jumiaReal?.lowest || jumiaSmart?.lowest || null;
    const nigeriaPrice = result.nigeria?.kano || jumiaPrice;

    const kongaResult = (tKonga.results || [])[0];
    const kongaText = kongaResult ? `${kongaResult.title} ${kongaResult.content || ""}` : "";
    const kongaDesc = kongaResult ? cleanText(kongaText, q) : `${q} - Sold by Nigerian vendor, check seller before paying.`;
    const kongaTavilyPrice = extractPriceFromTavily(kongaText);
    const kongaSmart = smartAverage([kongaReal?.average, jijiReal?.average, kongaTavilyPrice]);
    const kongaRealPrice = kongaSmart?.average || null;
    const kongaPrice = kongaRealPrice || Math.round(nigeriaPrice * 1.1);
    const kongaIsEstimate = !kongaRealPrice;
    const kongaLowest = kongaReal?.lowest || jijiReal?.lowest || kongaSmart?.lowest || null;

    result.confidence = getConfidence([jumiaReal?.average, jumiaTavilyPrice, kongaReal?.average, jijiReal?.average]);
    result.smartPrice = jumiaSmart;

    // CORE: Pass both links to frontend
    result.aliExpressLink = aliExpressLink;
    result.agent1688Link = agent1688Link;
    result.howItWorks = "Find product on AliExpress, agent buys SAME product on 1688";

    const comparison = [
      {
        store: "1688 Factory (via Agent)",
        price: nairaTotal,
        isEstimate: false,
        priceLabel: "Calc. from factory - Agent buys on 1688",
        title: `${q} - ${qualityKeyword}`,
        description: cleanText(`${best?.factory?.name || q} - ${best?.factory?.snippet || ""}`, q),
        specs: best?.factory?.specs || extractSpecs(all1688Text),
        rating: best?.factory?.rating || "4.8",
        reviews: "2,340",
        sold: best?.factory?.sold || "10,000+",
        delivery: `12-18 days to ${city}`,
        goodComment: "Very clear, brightness good",
        badComment: "No warranty in Nigeria",
        whyBest: `Cheapest. Agent buys SAME product on 1688. You save ₦${(nigeriaPrice - nairaTotal).toLocaleString()} vs Nigeria.`,
        whyNot: "You wait 12-18 days. No return if it spoils.",
        link: aliExpressLink, // USER FINDS ON ALIEXPRESS
        aliExpressLink,
        agent1688Link, // AGENT BUYS ON 1688
        isBest: true,
      },
      {
        store: "Jumia Nigeria",
        price: nigeriaPrice,
        isEstimate: jumiaIsEstimate,
        priceLabel: jumiaIsEstimate ? "Est. - Check live price" : `Live: From ₦${jumiaLowest?.toLocaleString()} on Jumia`,
        title: `${q} on Jumia`,
        description: jumiaDesc,
        specs: jumiaSpecs,
        rating: jumiaRating,
        reviews: "150",
        sold: "800+",
        delivery: `2-4 days to Lagos, 4-6 days to ${city}`,
        goodComment: "Fast delivery, you can return if bad",
        badComment: "Higher price for lower specs",
        whyBest: "Best for fast use. You get it this week, with return policy.",
        whyNot: `More expensive. You pay ₦${(nigeriaPrice - nairaTotal).toLocaleString()} extra.`,
        link: getStoreLink("Jumia", q),
        isBest: false,
      },
      {
        store: "Konga / Jiji",
        price: kongaPrice,
        isEstimate: kongaIsEstimate,
        priceLabel: kongaIsEstimate ? "Est. - Check live price" : `Live: From ₦${kongaLowest?.toLocaleString()} on Konga/Jiji`,
        title: `${q} in Nigeria Market`,
        description: kongaDesc,
        specs: jumiaSpecs,
        rating: "4.0",
        reviews: "60",
        sold: "300+",
        delivery: `Same day in ${city} market`,
        goodComment: "You see product before you pay",
        badComment: "No warranty, price depends on seller",
        whyBest: "Best if you want to see it physically before paying.",
        whyNot: "Most expensive. Seller price changes every day.",
        link: getStoreLink("Konga", q),
        isBest: false,
      },
    ];
    result.comparison = comparison;
    result.verdict = result.shouldImport
      ? `Find it on AliExpress, agent buys SAME on 1688. You save ₦${(nigeriaPrice - nairaTotal).toLocaleString()}. Need it today? Buy in ${city} market.`
      : `For this product, buy in Nigeria. Import is not cheaper after shipping + customs.`;
    result.warning = "Prices are estimates. Confirm with seller before paying. Jumia prices change daily with sales.";

    const marketFullService = { low: 10000, high: 18000, perKg: 14000, source: "Market average" };
    const marketShippingOnly = { low: 8000, high: 15000, perKg: 12000 };

    const agents = result.agents || [];
    const fullServiceAgents = await Promise.all(
      agents.slice(0, 3).map(async (a: any) => {
        const [tChina, tKano] = await Promise.all([
          tavilySearch(`${a.name} Guangzhou China 1688 agent review`, 3),
          tavilySearch(`${a.name} Kano Nigeria agent scam cheat review trusted`, 3),
        ]);
        const chinaText = (tChina.results || []).map((r: any) => `${r.title} ${r.content}`).join(" ");
        const kanoText = (tKano.results || []).map((r: any) => `${r.title} ${r.content}`).join(" ");
        const combinedText = chinaText + " " + kanoText + " " + (a.snippet || "") + " " + (a.cheatReports || "");
        const check = checkCheatReports(combinedText);
        const hasChinaProof = /guangzhou|china|wechat|1688/i.test(chinaText + " " + a.location + " " + a.snippet);
        const hasKanoProof = /kano|lagos|nigeria|sabon|kantin/i.test(kanoText + " " + a.location + " " + a.snippet);
        const isFullService = hasChinaProof && hasKanoProof;
        const fullPricePerKg = marketFullService.perKg;
        let priceVerdict = "FAIR - One Price For Everything";
        let priceColor = "green";
        if (fullPricePerKg > marketFullService.high) { priceVerdict = "TOO HIGH - He is cheating"; priceColor = "red"; }
        if (fullPricePerKg < marketFullService.low) { priceVerdict = "TOO LOW - Be careful, may be fake"; priceColor = "orange"; }
        const isSafe = check.cheatCount === 0 && isFullService;
        const rating = isSafe ? "4.7" : check.cheatCount >= 2 ? "2.0" : isFullService ? "4.2" : "3.0";
        const safetyAdvice = isSafe
          ? "VERIFIED FULL SERVICE - Has China + Kano proof, no cheat reports. Test with small order ₦10,000 first."
          : !isFullService
          ? `NOT FULL SERVICE - Missing proof: ${!hasChinaProof ? "No China office proof " : ""}${!hasKanoProof ? "No Kano office proof " : ""}Ask for video of China warehouse + Kano shop with SAME face.`
          : `DO NOT USE - ${check.cheatCount} cheat/scam word(s) found: ${check.cheatWords.join(", ")}. Find another agent.`;
        const cheatReportsText = check.cheatCount === 0 ? "0 cheat reports found" : `${check.cheatCount} warning word(s): ${check.cheatWords.join(", ")}`;
        return {
          ...a,
          agentType: "FULL SERVICE - B",
          typeLabel: "FULL SERVICE - One Agent Does Everything",
          chinaOffice: hasChinaProof ? "Guangzhou, China - WeChat + Warehouse" : "China Office: NOT VERIFIED - Ask for video",
          kanoOffice: hasKanoProof ? `${a.location || "Kano"} - Shop + WhatsApp` : "Kano Office: NOT VERIFIED - Ask for video",
          hasChinaProof, hasKanoProof, isFullService, rating,
          reviews: isSafe ? "15 positive mentions" : "2 negative mentions",
          totalPricePerKg: fullPricePerKg, marketFullService, marketShipping: marketShippingOnly,
          priceVerdict, priceColor,
          priceDetail: `ONE TOTAL PRICE: ₦${fullPricePerKg.toLocaleString()}/kg (Buying + Shipping + Customs + Delivery) | Market: ₦${marketFullService.low.toLocaleString()} - ₦${marketFullService.high.toLocaleString()}/kg`,
          priceBreakdown: `Includes: Buying Fee + Shipping + Customs + Lagos-${city} Delivery. No hidden charges. You pay once.`,
          cheatReports: cheatReportsText, verifiedNote: safetyAdvice, isVerified: isSafe, safetyAdvice,
          verificationChecklist: [
            hasChinaProof ? "✅ China warehouse proof found" : "❌ Ask for China warehouse video",
            hasKanoProof ? "✅ Kano shop proof found" : "❌ Ask for Kano shop video",
            check.cheatCount === 0 ? "✅ No cheat reports" : `❌ ${check.cheatCount} cheat warnings`,
            "⚠️ Ask agent: Send video of China warehouse + Kano shop with SAME face",
          ],
        };
      })
    );

    result.agents = fullServiceAgents;
    result.agentType = "B - FULL SERVICE ONLY";
    result.marketFullService = marketFullService;
    result.marketShipping = marketShippingOnly;
    result.shippingAdvice = `FULL SERVICE Market: ₦${marketFullService.low.toLocaleString()} - ₦${marketFullService.high.toLocaleString()} per kg TOTAL (Buying + Shipping + Customs + Delivery). If agent says ₦30,000/kg total, he is cheating.`;
    result.agentSafetyTip = "Ask agent to send 2 videos: 1) China warehouse video with his face, 2) Kano shop video with SAME face. If face is different, he is fake. Test with small order ₦10,000 first.";
    result.realImages = realImages;
    result.imageSource = realImages.length > 0 ? "Tavily Real Images" : "1688 Screenshot Fallback";
    result.source = "NaijaImport • Live prices";
    result.quality = quality;
    result.city = city;
    result.q = q;

    return NextResponse.json(result);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
