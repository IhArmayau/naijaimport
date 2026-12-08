"use client";
import { useState, useEffect } from "react";

const TRENDING = [
  { name: "Mini Projector", img: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=500&q=80", kano: 85000, importPrice: 9946, rating: "4.8", reviews: "2,340", tag: "-88%", icon: "📽️", stock: "In Stock" },
  { name: "Wireless Earbuds", img: "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=500&q=80", kano: 18000, importPrice: 4200, rating: "4.6", reviews: "1,120", tag: "-77%", icon: "🎧", stock: "In Stock" },
  { name: "Smart Watch", img: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=500&q=80", kano: 35000, importPrice: 8900, rating: "4.7", reviews: "980", tag: "-75%", icon: "⌚", stock: "In Stock" },
  { name: "Ring Light", img: "https://images.unsplash.com/photo-1598550476439-6847785fcea6?w=500&q=80", kano: 22000, importPrice: 5400, rating: "4.5", reviews: "640", tag: "-75%", icon: "💡", stock: "In Stock" },
  { name: "Power Bank 20000mAh", img: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=500&q=80", kano: 28000, importPrice: 7200, rating: "4.6", reviews: "1,540", tag: "-74%", icon: "🔋", stock: "Low Stock" },
  { name: "Hair Clipper", img: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=500&q=80", kano: 25000, importPrice: 6100, rating: "4.7", reviews: "890", tag: "-76%", icon: "✂️", stock: "In Stock" },
  { name: "Bluetooth Speaker", img: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500&q=80", kano: 30000, importPrice: 7800, rating: "4.5", reviews: "720", tag: "-74%", icon: "🔊", stock: "In Stock" },
  { name: "LED Strip Light", img: "https://images.unsplash.com/photo-1565538810643-b5bdb714032a?w=500&q=80", kano: 12000, importPrice: 2900, rating: "4.4", reviews: "410", tag: "-76%", icon: "✨", stock: "In Stock" },
];

const CATEGORIES = [
  { name: "Projector", icon: "📽️", query: "Mini Projector" },
  { name: "Earbuds", icon: "🎧", query: "Wireless Earbuds" },
  { name: "Watch", icon: "⌚", query: "Smart Watch" },
  { name: "Light", icon: "💡", query: "Ring Light" },
  { name: "Power", icon: "🔋", query: "Power Bank" },
  { name: "Clipper", icon: "✂️", query: "Hair Clipper" },
  { name: "Speaker", icon: "🔊", query: "Bluetooth Speaker" },
  { name: "Solar", icon: "☀️", query: "Solar Light" },
];

const CITIES = ["Kano", "Lagos", "Abuja", "Kaduna", "Port Harcourt", "Ibadan", "Enugu", "Katsina", "Taraba"];

function cleanSearchTerm(input: string) {
  const s = (input || "").toLowerCase().trim();
  if (s.includes("earpod") || s.includes("airpod") || s.includes("earbud") || s.includes("earphone")) return "Wireless Earbuds";
  if (s.includes("projector")) return "Mini Projector";
  if (s.includes("ring light") || s.includes("ringlight")) return "Ring Light";
  if (s.includes("power bank") || s.includes("powerbank")) return "Power Bank 20000mAh";
  if (s.includes("clipper") || s.includes("shaving")) return "Hair Clipper";
  if (s.includes("speaker")) return "Bluetooth Speaker";
  if (s.includes("watch")) return "Smart Watch";
  if (s.includes("solar")) return "Solar Light";
  if (s.includes("led") || s.includes("strip")) return "LED Strip Light";
  return input.trim();
}

function getQualities(productName: string) {
  const n = (productName || "").toLowerCase();
  if (n.includes("projector")) return [{ id: "cheap", label: "Cheap", desc: "720p" }, { id: "standard", label: "Standard", desc: "1080p" }, { id: "premium", label: "Premium", desc: "1080p • 5000L" }];
  if (n.includes("earbud") || n.includes("airpod") || n.includes("earphone")) return [{ id: "cheap", label: "Cheap", desc: "Basic" }, { id: "standard", label: "Standard", desc: "24h Battery" }, { id: "premium", label: "Premium", desc: "ANC • 36h" }];
  if (n.includes("watch")) return [{ id: "cheap", label: "Cheap", desc: "Basic" }, { id: "standard", label: "Standard", desc: "7 Days" }, { id: "premium", label: "Premium", desc: "GPS • 14 Days" }];
  if (n.includes("power bank") || n.includes("power")) return [{ id: "cheap", label: "Cheap", desc: "10000mAh" }, { id: "standard", label: "Standard", desc: "20000mAh" }, { id: "premium", label: "Premium", desc: "65W Fast" }];
  if (n.includes("clipper") || n.includes("hair")) return [{ id: "cheap", label: "Cheap", desc: "Basic" }, { id: "standard", label: "Standard", desc: "3h Battery" }, { id: "premium", label: "Premium", desc: "Titanium • 5h" }];
  if (n.includes("speaker")) return [{ id: "cheap", label: "Cheap", desc: "5W" }, { id: "standard", label: "Standard", desc: "20W • Bass" }, { id: "premium", label: "Premium", desc: "40W • Bass" }];
  if (n.includes("ring light") || n.includes("light") || n.includes("led") || n.includes("solar")) return [{ id: "cheap", label: "Cheap", desc: "Small" }, { id: "standard", label: "Standard", desc: "10 inch" }, { id: "premium", label: "Premium", desc: "18 inch RGB" }];
  return [{ id: "cheap", label: "Cheap", desc: "Basic" }, { id: "standard", label: "Standard", desc: "Good" }, { id: "premium", label: "Premium", desc: "Best" }];
}

function getRealImage(f: any, fallback: string) {
  if (f.factory?.image) return f.factory.image;
  if (f.realImage) return f.realImage;
  if (f.factory?.link) return `https://image.thum.io/get/width/600/crop/600/${encodeURIComponent(f.factory.link)}`;
  return fallback;
}

// ===== CORE: Find on AliExpress, Buy SAME on 1688, Confirm BEFORE Buy =====
function getAliExpressLink(productName: string) {
  return `https://www.aliexpress.com/wholesale?SearchText=${encodeURIComponent(productName)}`;
}

function getAgent1688Link(factoryLink: string | undefined, productName: string) {
  if (factoryLink && factoryLink.includes("1688.com")) return factoryLink;
  return `https://s.1688.com/selloffer/offer_search.htm?keywords=${encodeURIComponent(productName)}`;
}

function getStoreLink(store: string, productName: string) {
  const q = encodeURIComponent(productName);
  const s = (store || "").toLowerCase();
  if (s.includes("1688")) return getAliExpressLink(productName);
  if (s.includes("jumia")) return `https://www.jumia.com.ng/catalog/?q=${q}`;
  if (s.includes("jiji")) return `https://jiji.ng/search?query=${q}`;
  if (s.includes("konga")) return `https://www.konga.com/search?search=${q}`;
  if (s.includes("aliexpress")) return getAliExpressLink(productName);
  if (s.includes("slot")) return `https://slot.ng/?s=${q}`;
  return `https://www.google.com/search?q=${q}`;
}

function buildAgentLink(agent: any, message: string) {
  const text = encodeURIComponent(message);
  if (agent?.whatsapp) {
    const base = agent.whatsapp;
    if (base.includes("?text=")) return base.split("?text=")[0] + `?text=${text}`;
    if (base.includes("?")) return `${base}&text=${text}`;
    return `${base}?text=${text}`;
  }
  return `https://wa.me/?text=${text}`;
}

// EXACT MATCH: Agent must match by PHOTO, not keyword, and send photo back first
function buildExactMatchAgentMsg(productName: string, specs: string, qualityLabel: string, total: number, city: string, aliLink: string, agent1688Link: string) {
  return `Hello, NaijaImport. I am in ${city}, Nigeria. I found EXACT product on AliExpress. Find SAME product on 1688. DO NOT buy different one.

Product: ${productName}
Specs MUST MATCH: ${specs} - Quality: ${qualityLabel}
Total est ₦${total.toLocaleString()}

1) AliExpress Link (SEE EXACT PHOTO + SPECS - Screenshot this photo): ${aliLink}
2) 1688 Link (BUY SAME here): ${agent1688Link}

⚠️ HOW TO FIND EXACT PRODUCT ON 1688:
- DO NOT type name on 1688. 1688 will show 10,000 different products.
- Open AliExpress link, screenshot the product photo.
- Open 1688 App > Tap CAMERA icon > Upload that screenshot.
- 1688 will show SAME product by PHOTO. That is the exact one.

⚠️ BEFORE YOU BUY, YOU MUST SEND ME:
1. Screenshot / Photo of 1688 product you found
2. Specs of that 1688 product (must match AliExpress specs above)
3. 1688 price

I will check: Photo same? Specs same? Color same? Size same?
If I say YES, then you buy. If I say NO, DO NOT BUY.

Reply: "I understand, I will send photo first before buying"`;
}

export default function Home() {
  const [q, setQ] = useState("");
  const [quality, setQuality] = useState("standard");
  const [city, setCity] = useState("Kano");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [imgError, setImgError] = useState<Record<string, boolean>>({});
  const [timer, setTimer] = useState({ h: 11, m: 27, s: 30 });
  // EXACT MATCH: Checklist per factory - user ticks when agent sends photo back
  const [checks, setChecks] = useState<Record<string, { photo: boolean; specs: boolean; color: boolean; size: boolean }>>({});
  const [copied, setCopied] = useState("");

  useEffect(() => {
    const t = setInterval(() => {
      setTimer((prev) => {
        let { h, m, s } = prev;
        s -= 1;
        if (s < 0) { s = 59; m -= 1; }
        if (m < 0) { m = 59; h -= 1; }
        if (h < 0) { h = 11; m = 59; s = 59; }
        return { h, m, s };
      });
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const QUALITIES = getQualities(q || "Mini Projector");
  const qualityLabel = QUALITIES.find((x) => x.id === quality)?.desc || "";

  async function search(query?: string, qualityOverride?: string) {
    const raw = query || q;
    if (!raw) return;
    const term = cleanSearchTerm(raw);
    const ql = qualityOverride || quality;
    setQ(term);
    setLoading(true); setData(null); setImgError({}); setChecks({});
    window.scrollTo({ top: 0, behavior: "smooth" });
    const res = await fetch(`/api/search?q=${encodeURIComponent(term)}&quality=${ql}&city=${encodeURIComponent(city)}`);
    const json = await res.json(); setData(json); setLoading(false);
  }

  const toggleCheck = (key: string, field: "photo" | "specs" | "color" | "size") => {
    setChecks((prev) => ({ ...prev, [key]: { photo: false, specs: false, color: false, size: false, ...(prev[key] || {}), [field]: !(prev[key]?.[field]) } }));
  };

  const copyText = async (text: string, id: string) => {
    try { await navigator.clipboard.writeText(text); } catch { }
    setCopied(id);
    setTimeout(() => setCopied(""), 2000);
  };

  const best = data?.factories?.[0];
  const fallbackImg = TRENDING.find((t) => t.name.toLowerCase() === q.toLowerCase())?.img || TRENDING[0].img;
  const firstAgent = data?.agents?.[0];
  const comparison = data?.comparison || [];
  const verdict = data?.verdict;

  return (
    <div className="min-h-screen bg-white text-black pb-10">
      <div className="bg-white text-black px-4 pt-4 pb-3 sticky top-0 z-20 shadow-sm border-b">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-black tracking-tight text-black">Naija<span className="text-green-600">Import</span></h1>
            <div className="flex items-center gap-2">
              <span className="bg-gray-100 text-[11px] font-bold px-2 py-1 rounded-full">📍 {city}</span>
              <span className="bg-green-100 text-green-700 text-[11px] font-bold px-2 py-1 rounded-full">LIVE • 1688</span>
            </div>
          </div>
          <div className="flex gap-1.5 mt-2.5 overflow-x-auto pb-1">
            {CITIES.map((c) => (
              <button key={c} onClick={() => setCity(c)} className={`whitespace-nowrap text-[11px] px-3 py-1.5 rounded-full font-bold shrink-0 ${city === c ? "bg-black text-white" : "bg-gray-100 text-gray-700"}`}>
                {c}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-gray-400 mt-1">Delivering to <span className="text-black font-bold">{city}</span> • Tap to change city • For all Nigeria</p>
          <div className="flex gap-2 mt-2">
            <div className="flex-1 bg-gray-100 rounded-full flex items-center px-4 py-2.5">
              <span className="text-gray-400 text-sm">🔍</span>
              <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && search()} className="flex-1 outline-none text-sm px-2 text-black bg-transparent min-w-0" placeholder="Search... e.g. earpod, projector" />
            </div>
            <button onClick={() => search()} disabled={loading} className="bg-black text-white px-4 py-2.5 rounded-full font-bold text-sm shrink-0 flex items-center gap-1.5">
              {loading ? (<><span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>...</>) : "Search"}
            </button>
          </div>
          <p className="text-[10px] font-bold text-gray-400 mt-2.5">CHOOSE QUALITY FOR: <span className="text-black">{q || "Mini Projector"}</span></p>
          <div className="grid grid-cols-3 gap-1.5 mt-1.5">
            {QUALITIES.map((ql) => (
              <button key={ql.id} onClick={() => { setQuality(ql.id); if (q) search(q, ql.id); }} className={`text-[11px] px-1 py-2 rounded-full font-bold text-center leading-tight ${quality === ql.id ? "bg-black text-white" : "bg-gray-100 text-gray-700"}`}>
                {ql.label} • {ql.desc}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-3 pt-1">
        {!data && !loading && (
          <div className="bg-green-50 border border-green-100 rounded-2xl p-4 mt-3 flex items-center justify-between">
            <div>
              <p className="text-[10px] bg-green-600 text-white inline-block px-2 py-0.5 rounded-full font-bold">IMPORT DEAL • SAVE UP TO 88% • {city.toUpperCase()}</p>
              <p className="font-black text-lg leading-tight mt-2 text-black">Find on AliExpress<br />Agent Buys SAME on 1688</p>
              <p className="text-xs text-gray-600 mt-1">You find product. Agent matches by PHOTO. You confirm before agent buys.</p>
              <p className="text-[11px] font-bold mt-2 text-black">Ends in: <span className="bg-black text-white px-1.5 py-0.5 rounded">{String(timer.h).padStart(2, "0")}</span> : <span className="bg-black text-white px-1.5 py-0.5 rounded">{String(timer.m).padStart(2, "0")}</span> : <span className="bg-black text-white px-1.5 py-0.5 rounded">{String(timer.s).padStart(2, "0")}</span></p>
            </div>
            <div className="text-5xl shrink-0">📦</div>
          </div>
        )}

        {!data && !loading && (
          <div className="bg-white rounded-2xl border p-3 mt-3">
            <p className="font-bold text-sm px-1">Shop By Category</p>
            <div className="grid grid-cols-4 gap-2 mt-2">
              {CATEGORIES.map((c) => (
                <button key={c.name} onClick={() => search(c.query)} className="flex flex-col items-center gap-1 py-1">
                  <span className="w-14 h-14 bg-gray-50 border border-gray-100 rounded-full flex items-center justify-center text-2xl">{c.icon}</span>
                  <span className="text-[11px] font-semibold text-center leading-tight">{c.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {loading && (
          <div className="bg-white rounded-2xl border p-5 mt-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center shrink-0"><span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span></div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm truncate">Finding best price for "{q}"...</p>
                <p className="text-xs text-gray-500">Finding on AliExpress + 1688 • {city}</p>
              </div>
              <span className="text-[10px] bg-green-100 text-green-700 px-2 py-1 rounded-full font-bold shrink-0">LIVE</span>
            </div>
            <div className="w-full bg-gray-100 h-2 rounded-full mt-4 overflow-hidden"><div className="h-full bg-green-500 rounded-full animate-pulse" style={{ width: "70%" }}></div></div>
            <div className="grid grid-cols-2 gap-3 mt-4"><div className="h-28 bg-gray-100 rounded-xl animate-pulse"></div><div className="h-28 bg-gray-100 rounded-xl animate-pulse"></div></div>
          </div>
        )}

        {data?.error && <p className="mt-3 p-4 bg-red-50 border rounded-xl text-sm">Error: {data.error}</p>}

        {data && !data.error && best && (
          <div className="mt-3">
            <div className="bg-white rounded-2xl border p-4">
              <div className="flex justify-between items-start gap-2">
                <div className="min-w-0">
                  <p className="font-black text-lg leading-tight">{q} <span className="text-xs font-normal text-green-600">({qualityLabel}) • {city}</span></p>
                  <p className="text-xs text-gray-500">{best.factory.specs || "Specs"} • ⭐ {best.factory.rating || "4.8"} ({best.factory.sold || "2,340"} sold)</p>
                </div>
                <span className={`text-[11px] px-2 py-1 rounded-full font-bold shrink-0 ${data.shouldImport ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{data.shouldImport ? "IMPORT CHEAPER" : "BUY IN NIGERIA"}</span>
              </div>
              <div className="flex items-end gap-2 mt-3 flex-wrap">
                <p className="text-2xl font-black">₦{best.calc.total.toLocaleString()}</p>
                <p className="text-sm text-gray-400 line-through mb-1">₦{data.nigeria.kano.toLocaleString()}</p>
                <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-full mb-1">-{Math.round((1 - best.calc.total / data.nigeria.kano) * 100)}%</span>
              </div>
              <p className="text-[11px] text-gray-500">1688 Total (Factory + Shipping + Customs + Full Agent) • {city} Price: ₦{data.nigeria.kano.toLocaleString()} • Save: <span className="text-green-600 font-bold">₦{data.saveVsKano.toLocaleString()}</span></p>
              <p className="text-[11px] text-gray-500 mt-1">Delivering to {city} • 1 Yuan = ₦{data.rate}</p>
              {data.confidence && <p className="text-[11px] font-bold mt-1" style={{ color: data.confidence.color === "green" ? "#16a34a" : data.confidence.color === "yellow" ? "#ca8a04" : "#ea580c" }}>● {data.confidence.label}</p>}
              <div className="bg-blue-50 p-3 rounded-xl mt-2">
                <p className="text-[11px] font-bold text-blue-800">ℹ️ EXACT MATCH - 3 Steps:</p>
                <p className="text-[11px] text-blue-700 mt-1 leading-relaxed">1. You find product on AliExpress below<br />2. Agent finds SAME by PHOTO on 1688 + sends you photo back<br />3. You check photo + specs below, tap YES to buy or NO if wrong</p>
              </div>
              <p className="text-[11px] text-orange-700 bg-orange-50 p-2 rounded-lg mt-2">⚠️ NEVER let agent buy without sending photo first. If agent buys wrong product, you lose money.</p>
            </div>

            {comparison.length > 0 && (
              <div className="bg-white rounded-2xl border p-4 mt-3">
                <p className="font-bold">Compare Prices</p>
                <p className="text-xs text-gray-500">Same product, different stores. Best price is highlighted.</p>
                {comparison.map((c: any, i: number) => {
                  const is1688 = c.store.toLowerCase().includes("1688");
                  return (
                    <div key={i} className={`border rounded-xl p-3 mt-3 ${c.isBest ? "border-green-500 bg-green-50" : ""}`}>
                      <div className="flex justify-between items-start gap-2">
                        <p className="font-bold text-sm">{is1688 ? "1688 Factory (via Agent)" : c.store} {c.isBest ? "• BEST PRICE" : ""}</p>
                        <div className="text-right shrink-0">
                          <p className="font-black text-base">₦{c.price?.toLocaleString?.() || c.price}</p>
                          {c.priceLabel && <p className={`text-[10px] font-bold ${c.isEstimate ? "text-orange-600" : "text-green-600"}`}>{c.priceLabel}</p>}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-2 text-[11px]">
                        {c.rating && <span className="bg-yellow-100 px-2 py-0.5 rounded-full font-bold">⭐ {c.rating}</span>}
                        {c.delivery && <span className="bg-gray-100 px-2 py-0.5 rounded-full">🚚 {c.delivery}</span>}
                        {c.sold && <span className="bg-blue-100 px-2 py-0.5 rounded-full">Sold: {c.sold}</span>}
                      </div>
                      {c.whyBest && <p className="text-xs font-bold mt-2 text-green-700">✅ {c.whyBest}</p>}
                      {c.whyNot && <p className="text-xs text-gray-600 mt-1">❌ {c.whyNot}</p>}
                      {is1688 ? (
                        <>
                          <a href={getAliExpressLink(q)} target="_blank" className="block text-center text-xs bg-black text-white py-2 rounded-lg mt-2 font-bold">Find Same Product on AliExpress →</a>
                          <p className="text-[10px] text-gray-500 mt-1">Find it on AliExpress, agent will match SAME by photo on 1688.</p>
                        </>
                      ) : (
                        <a href={getStoreLink(c.store, q)} target="_blank" className="block text-center text-xs bg-black text-white py-2 rounded-lg mt-2 font-bold">View on {c.store} →</a>
                      )}
                    </div>
                  );
                })}
                {verdict && <div className="bg-black text-white rounded-xl p-3 mt-3"><p className="font-bold text-sm">Our Advice</p><p className="text-xs mt-1 leading-relaxed">{verdict}</p></div>}
              </div>
            )}

            <div className="bg-white rounded-2xl border p-4 mt-3">
              <p className="font-bold">Factory Picks - Find on AliExpress, Match on 1688, Confirm Before Buy</p>
              <p className="text-xs text-gray-500">Step 1: Find on AliExpress. Step 2: Agent matches by photo. Step 3: You confirm.</p>
              {data.factories.map((f: any, i: number) => {
                const key = `factory-${i}`;
                const realImg = getRealImage(f, fallbackImg);
                const showFallback = imgError[key];
                const aliExpressLink = f.aliExpressLink || getAliExpressLink(q);
                const agent1688Link = f.agent1688Link || getAgent1688Link(f.factory.link, q);
                const check = checks[key] || { photo: false, specs: false, color: false, size: false };
                const allChecked = check.photo && check.specs && check.color && check.size;
                const exactMsg = buildExactMatchAgentMsg(f.factory.name, f.factory.specs || "", qualityLabel, f.calc.total, city, aliExpressLink, agent1688Link);
                const agentLink = buildAgentLink(firstAgent, exactMsg);
                const myAgentLink = `https://wa.me/?text=${encodeURIComponent(exactMsg)}`;
                const yesMsg = `YES - BUY THIS ONE. I checked your 1688 photo. Photo SAME as AliExpress, Specs SAME: ${f.factory.specs || ""}, Color SAME, Size SAME. Buy it now. Product: ${f.factory.name} - Total ₦${f.calc.total.toLocaleString()} - Deliver to ${city} in ONE price.`;
                const noMsg = `NO - WRONG PRODUCT. DO NOT BUY. Your 1688 photo is DIFFERENT from AliExpress photo. Photo / Specs / Color / Size does NOT match. Find another one on 1688 by PHOTO and send me new photo. Do NOT buy this one. Product: ${f.factory.name}`;
                const yesLink = buildAgentLink(firstAgent, yesMsg);
                const noLink = buildAgentLink(firstAgent, noMsg);
                return (
                  <div key={i} className="border rounded-xl p-3 mt-3">
                    <div className="flex gap-3">
                      <a href={aliExpressLink} target="_blank" className="shrink-0 relative">
                        <img src={showFallback ? fallbackImg : realImg} onError={() => setImgError((prev) => ({ ...prev, [key]: true }))} alt={f.factory.name} className="w-24 h-24 object-cover rounded-xl border" />
                        <span className="absolute -top-1 -left-1 bg-black text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">{i === 0 ? "1" : i === 1 ? "2" : "3"}</span>
                      </a>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm leading-tight line-clamp-2">{f.factory.name}</p>
                        <p className="text-[11px] text-gray-500 mt-0.5">⭐ {f.factory.rating || "4.8"} • Sold: {f.factory.sold || "10,000+"} • {f.factory.specs || ""}</p>
                        <p className="font-black text-base mt-1">₦{f.calc.total.toLocaleString()} <span className="text-xs font-normal text-gray-400 line-through">₦{data.nigeria.kano.toLocaleString()}</span></p>
                        <p className="text-[10px] text-green-600 font-bold">Save ₦{(data.nigeria.kano - f.calc.total).toLocaleString()} • Deliver to {city}</p>
                      </div>
                    </div>
                    <p className="text-xs text-gray-600 mt-2 line-clamp-2">{f.factory.snippet}</p>
                    <div className="text-[11px] mt-2 bg-gray-50 p-2 rounded-lg"><p>Factory ₦{f.calc.factory.toLocaleString()} + Shipping ₦{f.calc.shipping.toLocaleString()} + Customs ₦{f.calc.customs.toLocaleString()} + Agent ₦{f.calc.agentFee.toLocaleString()} + Lagos-{city} ₦{f.calc.lagosToKano.toLocaleString()} + Bank ₦{f.calc.bankCharge.toLocaleString()} = <b>₦{f.calc.total.toLocaleString()}</b></p></div>

                    {/* STEP 1 - FIND */}
                    <p className="text-[11px] font-bold mt-3">STEP 1 - Find Exact Product:</p>
                    <div className="flex gap-2 mt-1">
                      <a href={aliExpressLink} target="_blank" className="flex-1 text-center text-xs bg-black text-white py-2 rounded-lg font-bold">Find on AliExpress</a>
                      <button onClick={() => copyText(aliExpressLink, `ali-${key}`)} className="px-3 text-xs bg-gray-100 rounded-lg font-bold border">{copied === `ali-${key}` ? "Copied ✅" : "Copy Link"}</button>
                    </div>
                    <p className="text-[10px] text-gray-500 mt-1">Screenshot this AliExpress photo. Send screenshot to agent.</p>

                    {/* STEP 2 - SEND TO AGENT */}
                    <p className="text-[11px] font-bold mt-3">STEP 2 - Send To Agent (Agent MUST send photo back first):</p>
                    <div className="flex gap-2 mt-1">
                      <a href={agentLink} target="_blank" className="flex-1 text-center text-xs bg-green-600 text-white py-2 rounded-lg font-bold">Send To Agent - Match By Photo</a>
                    </div>
                    <a href={myAgentLink} target="_blank" className="block text-center text-[11px] text-gray-600 underline mt-1">Or Share To My Own Agent</a>

                    {/* STEP 3 - CONFIRM BEFORE BUY */}
                    <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 mt-3">
                      <p className="text-[11px] font-bold">STEP 3 - Agent Sent Photo Back? Check EXACT MATCH:</p>
                      <p className="text-[10px] text-gray-600 mt-1">Tick ONLY if agent's 1688 photo matches AliExpress. All 4 must be YES.</p>
                      {([["photo", "📸 Photo SAME? - Same shape, same look"], ["specs", `⚙️ Specs SAME? - ${f.factory.specs || "Specs"}`], ["color", "🎨 Color SAME?"], ["size", "📏 Size SAME?"]] as const).map(([field, label]) => (
                        <button key={field} onClick={() => toggleCheck(key, field)} className={`flex items-center gap-2 w-full text-left text-[11px] p-2 rounded-lg mt-1 font-bold ${check[field] ? "bg-green-100 text-green-700" : "bg-white border"}`}>
                          <span className={`w-4 h-4 rounded border flex items-center justify-center text-[10px] ${check[field] ? "bg-green-600 text-white" : "bg-white"}`}>{check[field] ? "✓" : ""}</span>
                          {label}
                        </button>
                      ))}
                      {allChecked ? (
                        <p className="text-[11px] font-bold text-green-700 bg-green-100 p-2 rounded-lg mt-2">✅ All 4 MATCH - Safe to buy. Tap YES below.</p>
                      ) : (
                        <p className="text-[11px] font-bold text-orange-700 bg-orange-100 p-2 rounded-lg mt-2">⚠️ Do NOT tap YES until all 4 are ticked. If any is NO, tap NO.</p>
                      )}
                      <div className="flex gap-2 mt-2">
                        <a href={allChecked ? yesLink : "#"} onClick={(e) => { if (!allChecked) e.preventDefault(); }} className={`flex-1 text-center text-xs py-2.5 rounded-lg font-bold ${allChecked ? "bg-green-600 text-white" : "bg-gray-200 text-gray-400"}`}>✅ YES - Buy This One</a>
                        <a href={noLink} target="_blank" className="flex-1 text-center text-xs bg-red-600 text-white py-2.5 rounded-lg font-bold">❌ NO - Wrong Product</a>
                      </div>
                      <p className="text-[10px] text-gray-500 mt-1 text-center">YES = Agent buys now. NO = Agent must find another by photo.</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-white rounded-2xl border p-4 mt-3 border-t-4 border-green-500">
              <p className="font-bold">Full Service Agent - Matches SAME on 1688 • For {city}</p>
              <p className="text-xs text-gray-600 mt-1">You find on AliExpress. Agent matches SAME by photo on 1688 + Ships + Clears + Delivers to {city}. One payment.</p>
              {data.shippingAdvice && <p className="text-[11px] text-blue-800 bg-blue-50 p-2 rounded-lg mt-2">{data.shippingAdvice} • To {city}.</p>}
              {data.agents?.map((a: any, i: number) => {
                const aliLink = getAliExpressLink(q);
                const agent1688 = getAgent1688Link(best.factory.link, q);
                const agentMsg = buildExactMatchAgentMsg(q, best.factory.specs || "", qualityLabel, best.calc.total, city, aliLink, agent1688);
                const chatLink = buildAgentLink(a, agentMsg);
                return (
                  <div key={i} className="border rounded-xl p-3 mt-3">
                    <div className="flex justify-between items-start gap-2">
                      <p className="font-bold text-sm">{a.name}</p>
                      <span className={`text-[10px] px-2 py-1 rounded-full font-bold shrink-0 ${a.isVerified ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"}`}>{a.isVerified ? "VERIFIED" : "CHECK PROOF"}</span>
                    </div>
                    <div className="text-xs mt-2 space-y-1 bg-gray-50 p-2 rounded-lg">
                      <p>{a.chinaOffice || "Guangzhou, China"}</p>
                      <p>{a.kanoOffice || `${a.location || "Kano"} • Delivers to ${city}`}</p>
                      <p>📞 {a.phone} • ⭐ {a.rating || "4.7"} • {a.cheatReports || "0 cheat reports"}</p>
                    </div>
                    <div className="bg-black text-white rounded-lg p-2 mt-2">
                      <p className="text-xs font-bold">ONE TOTAL PRICE • To {city}</p>
                      <p className="text-[11px] mt-1">{a.priceDetail || `₦${a.totalPricePerKg?.toLocaleString()}/kg TOTAL`}</p>
                      <p className="text-[11px] text-gray-300">{a.priceBreakdown || "Buying + Shipping + Customs + Delivery. No hidden charges."}</p>
                    </div>
                    {a.verificationChecklist && <div className="bg-green-50 p-2 rounded-lg mt-2">{a.verificationChecklist.map((v: string, vi: number) => (<p key={vi} className="text-[11px]">{v}</p>))}</div>}
                    <p className="text-[11px] text-orange-700 bg-orange-50 p-2 rounded-lg mt-2">{a.safetyAdvice || a.verifiedNote || "Test with ₦10,000 small order first."}</p>
                    <a href={chatLink} target="_blank" className="block text-center text-xs bg-green-600 text-white py-2.5 rounded-lg mt-2 font-bold">Chat Agent - Match SAME on 1688, Deliver To {city}</a>
                  </div>
                );
              })}
              {data.agentSafetyTip && <p className="text-[11px] text-red-700 bg-red-50 p-2 rounded-lg mt-3">⚠️ {data.agentSafetyTip}</p>}
              <button onClick={() => setData(null)} className="w-full text-center text-xs text-gray-500 underline mt-3">← Back to Home Deals</button>
            </div>
          </div>
        )}

        {!data && !loading && (
          <div className="mt-3">
            <div className="flex justify-between items-center px-1">
              <h3 className="font-black text-base">Import Deals In {city} • Save 70-88%</h3>
              <span className="text-xs text-gray-500">AliExpress Find • 1688 Buy</span>
            </div>
            <p className="text-xs text-gray-500 px-1">Find on AliExpress, agent matches SAME by photo on 1688, you confirm before buy.</p>
            <div className="grid grid-cols-2 gap-2.5 mt-2.5">
              {TRENDING.map((p) => (
                <button key={p.name} onClick={() => search(p.name)} className="bg-white rounded-xl border overflow-hidden text-left">
                  <div className="relative">
                    <img src={p.img} alt={p.name} className="w-full h-36 object-cover" />
                    <span className="absolute top-2 left-2 bg-green-600 text-white text-[11px] px-2 py-0.5 rounded-full font-bold">{p.tag}</span>
                    <span className="absolute top-2 right-2 bg-black/70 text-white text-[10px] px-1.5 py-0.5 rounded-full">{p.stock}</span>
                  </div>
                  <div className="p-2.5">
                    <p className="font-semibold text-[13px] leading-tight line-clamp-2 min-h-[34px]">{p.name}</p>
                    <p className="text-[11px] text-gray-500 mt-0.5">⭐ {p.rating} ({p.reviews})</p>
                    <p className="font-black text-[15px] mt-1">₦{p.importPrice.toLocaleString()}</p>
                    <p className="text-[11px] text-gray-400"><span className="line-through">₦{p.kano.toLocaleString()}</span> <span className="text-green-600 font-bold">{city} Price</span></p>
                    <p className="text-[11px] text-green-600 font-bold mt-1">Find on AliExpress →</p>
                  </div>
                </button>
              ))}
            </div>
            <div className="bg-white rounded-2xl border p-4 mt-4">
              <p className="font-bold text-sm">How To Make Sure Agent Buys EXACT Product?</p>
              <p className="text-xs text-gray-600 mt-1 leading-relaxed">1. Find on AliExpress, screenshot photo.<br />2. Agent uploads screenshot to 1688 Camera Search (NOT typing name).<br />3. Agent sends you 1688 photo back.<br />4. You compare: Photo SAME? Specs SAME? Color SAME? Size SAME?<br />5. If ALL 4 YES → Tap YES - Buy. If ANY NO → Tap NO - Find another.</p>
              <p className="text-[11px] text-orange-700 bg-orange-50 p-2 rounded-lg mt-2">⚠️ NEVER let agent buy without sending photo first. If agent buys wrong, you lose money.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
