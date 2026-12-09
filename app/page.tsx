"use client";
import { useState, useEffect } from "react";

const TRENDING = [
  { name: "Mini Projector", img: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=500&q=80", rating: "4.8", reviews: "2,340", icon: "📽️", stock: "In Stock" },
  { name: "Wireless Earbuds", img: "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=500&q=80", rating: "4.6", reviews: "1,120", icon: "🎧", stock: "In Stock" },
  { name: "Smart Watch", img: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=500&q=80", rating: "4.7", reviews: "980", icon: "⌚", stock: "In Stock" },
  { name: "Ring Light", img: "https://images.unsplash.com/photo-1598550476439-6847785fcea6?w=500&q=80", rating: "4.5", reviews: "640", icon: "💡", stock: "In Stock" },
  { name: "Power Bank 20000mAh", img: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=500&q=80", rating: "4.6", reviews: "1,540", icon: "🔋", stock: "Low Stock" },
  { name: "Hair Clipper", img: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=500&q=80", rating: "4.7", reviews: "890", icon: "✂️", stock: "In Stock" },
  { name: "Bluetooth Speaker", img: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500&q=80", rating: "4.5", reviews: "720", icon: "🔊", stock: "In Stock" },
  { name: "LED Strip Light", img: "https://images.unsplash.com/photo-1565538810643-b5bdb714032a?w=500&q=80", rating: "4.4", reviews: "410", icon: "✨", stock: "In Stock" },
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
  { name: "iPhone", icon: "📱", query: "iPhone 13" },
  { name: "Wig", icon: "💇‍♀️", query: "Human Hair Wig" },
  { name: "Clothes", icon: "👗", query: "Abaya Dress" },
  { name: "Perfume", icon: "🧴", query: "Perfume" },
];

const CITIES = ["Kano", "Lagos", "Abuja", "Kaduna", "Port Harcourt", "Ibadan", "Enugu", "Katsina", "Taraba"];
const COUNTRY_FILTERS = ["All", "China", "Dubai", "Turkey", "USA", "UK", "India", "Nigeria"];

// ===== ALL SITES - ALL COUNTRIES =====
function getAllSites(product: string) {
  const q = encodeURIComponent(product);
  return [
    { name: "AliExpress", country: "China", type: "China • Import", desc: "Best to FIND product. English, works in Nigeria.", icon: "🛒", color: "bg-red-50 border-red-200", btn: "bg-red-600", link: `https://www.aliexpress.com/wholesale?SearchText=${q}`, badge: "START HERE" },
    { name: "1688", country: "China", type: "China • Cheapest", desc: "Agent buys SAME cheapest. Agent only, blocks Nigeria.", icon: "🏭", color: "bg-orange-50 border-orange-200", btn: "bg-orange-600", link: `https://s.1688.com/selloffer/offer_search.htm?keywords=${q}`, badge: "AGENT ONLY" },
    { name: "Taobao", country: "China", type: "China • Fashion", desc: "Clothes, shoes, bags. More styles than 1688.", icon: "👗", color: "bg-pink-50 border-pink-200", btn: "bg-pink-600", link: `https://s.taobao.com/search?q=${q}`, badge: "FASHION" },
    { name: "Pinduoduo", country: "China", type: "China • Bulk", desc: "Cheapest bulk, household.", icon: "📦", color: "bg-yellow-50 border-yellow-200", btn: "bg-yellow-600", link: `https://mobile.pinduoduo.com/search_result.html?search_key=${q}`, badge: "BULK" },
    { name: "Alibaba", country: "China", type: "China • Wholesale", desc: "100+ pieces wholesale.", icon: "🏢", color: "bg-blue-50 border-blue-200", btn: "bg-blue-600", link: `https://www.alibaba.com/trade/search?SearchText=${q}`, badge: "WHOLESALE" },
    { name: "DHgate", country: "China", type: "China • Wholesale", desc: "Shoes, bags, watches small wholesale.", icon: "👟", color: "bg-purple-50 border-purple-200", btn: "bg-purple-600", link: `https://www.dhgate.com/wholesale/search.do?searchkey=${q}`, badge: "WHOLESALE" },
    { name: "Noon Dubai", country: "Dubai", type: "Dubai • Electronics", desc: "Best for phones, electronics, perfumes, watches.", icon: "🇦🇪", color: "bg-amber-50 border-amber-200", btn: "bg-amber-600", link: `https://www.noon.com/search?q=${q}`, badge: "DUBAI BEST" },
    { name: "Amazon.ae", country: "Dubai", type: "Dubai • Original", desc: "Amazon Dubai. Original products.", icon: "📦", color: "bg-slate-50 border-slate-200", btn: "bg-slate-700", link: `https://www.amazon.ae/s?k=${q}`, badge: "ORIGINAL" },
    { name: "Dubizzle Dubai", country: "Dubai", type: "Dubai • Market", desc: "Dubai market like Jiji. Used + new phones.", icon: "🏷️", color: "bg-cyan-50 border-cyan-200", btn: "bg-cyan-600", link: `https://dubai.dubizzle.com/search?keywords=${q}`, badge: "MARKET" },
    { name: "Dragon Mart", country: "Dubai", type: "Dubai • Wholesale", desc: "Dubai wholesale market. Cheapest bulk from Dubai.", icon: "🐉", color: "bg-red-50 border-red-200", btn: "bg-red-700", link: `https://www.google.com/search?q=Dragon+Mart+Dubai+${q}`, badge: "WHOLESALE" },
    { name: "Trendyol", country: "Turkey", type: "Turkey • Fashion", desc: "Best for clothes, shoes, bags. Cheaper than China for fashion.", icon: "🇹🇷", color: "bg-rose-50 border-rose-200", btn: "bg-rose-600", link: `https://www.trendyol.com/sr?q=${q}`, badge: "FASHION BEST" },
    { name: "Hepsiburada", country: "Turkey", type: "Turkey • General", desc: "Like Jumia of Turkey. Electronics + fashion.", icon: "🛍️", color: "bg-orange-50 border-orange-200", btn: "bg-orange-500", link: `https://www.hepsiburada.com/ara?q=${q}`, badge: "TURKEY" },
    { name: "Amazon USA", country: "USA", type: "USA • Original", desc: "Original brands, sneakers, gadgets. Trusted.", icon: "🇺🇸", color: "bg-blue-50 border-blue-200", btn: "bg-blue-700", link: `https://www.amazon.com/s?k=${q}`, badge: "ORIGINAL" },
    { name: "eBay USA", country: "USA", type: "USA • Used + New", desc: "Used + new. Cheap for phones, watches, sneakers.", icon: "💰", color: "bg-indigo-50 border-indigo-200", btn: "bg-indigo-600", link: `https://www.ebay.com/sch/i.html?_nkw=${q}`, badge: "CHEAP" },
    { name: "Walmart USA", country: "USA", type: "USA • Household", desc: "Cheap household, groceries, electronics.", icon: "🏪", color: "bg-sky-50 border-sky-200", btn: "bg-sky-600", link: `https://www.walmart.com/search?q=${q}`, badge: "HOUSEHOLD" },
    { name: "Amazon UK", country: "UK", type: "UK • Original", desc: "UK original. Best for UK thrift / bales.", icon: "🇬🇧", color: "bg-violet-50 border-violet-200", btn: "bg-violet-600", link: `https://www.amazon.co.uk/s?k=${q}`, badge: "UK" },
    { name: "eBay UK", country: "UK", type: "UK • Used", desc: "UK used, thrift, bales, phones.", icon: "👕", color: "bg-fuchsia-50 border-fuchsia-200", btn: "bg-fuchsia-600", link: `https://www.ebay.co.uk/sch/i.html?_nkw=${q}`, badge: "THRIFT" },
    { name: "IndiaMART", country: "India", type: "India • Wigs + Wholesale", desc: "Best for wigs, hair, medicine, spices.", icon: "🇮🇳", color: "bg-emerald-50 border-emerald-200", btn: "bg-emerald-600", link: `https://dir.indiamart.com/search.mp?ss=${q}`, badge: "WIGS BEST" },
    { name: "Jumia", country: "Nigeria", type: "Nigeria • Fast", desc: "Nigeria price. Fast 2-4 days.", icon: "🇳🇬", color: "bg-green-50 border-green-200", btn: "bg-green-600", link: `https://www.jumia.com.ng/catalog/?q=${q}`, badge: "NIGERIA" },
    { name: "Konga", country: "Nigeria", type: "Nigeria • Fast", desc: "Nigeria price. Compare with Jumia.", icon: "🛍️", color: "bg-emerald-50 border-emerald-200", btn: "bg-emerald-600", link: `https://www.konga.com/search?search=${q}`, badge: "NIGERIA" },
    { name: "Jiji", country: "Nigeria", type: "Nigeria • Market", desc: "Market / Used price in Kano.", icon: "🏪", color: "bg-lime-50 border-lime-200", btn: "bg-lime-600", link: `https://jiji.ng/search?query=${q}`, badge: "MARKET" },
    { name: "Slot", country: "Nigeria", type: "Nigeria • Electronics", desc: "Phones, electronics.", icon: "📱", color: "bg-cyan-50 border-cyan-200", btn: "bg-cyan-600", link: `https://slot.ng/?s=${q}`, badge: "ELECTRONICS" },
  ];
}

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
  if (s.includes("iphone")) return "iPhone 13";
  if (s.includes("wig") || s.includes("hair")) return "Human Hair Wig";
  if (s.includes("abaya") || s.includes("dress") || s.includes("cloth")) return "Abaya Dress";
  if (s.includes("perfume")) return "Perfume";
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
  if (n.includes("iphone") || n.includes("phone")) return [{ id: "cheap", label: "Cheap", desc: "Used" }, { id: "standard", label: "Standard", desc: "New" }, { id: "premium", label: "Premium", desc: "Pro Max" }];
  if (n.includes("wig") || n.includes("hair")) return [{ id: "cheap", label: "Cheap", desc: "Synthetic" }, { id: "standard", label: "Standard", desc: "Human Hair" }, { id: "premium", label: "Premium", desc: "Virgin Hair" }];
  if (n.includes("abaya") || n.includes("dress") || n.includes("cloth") || n.includes("perfume")) return [{ id: "cheap", label: "Cheap", desc: "Basic" }, { id: "standard", label: "Standard", desc: "Good" }, { id: "premium", label: "Premium", desc: "Luxury" }];
  if (n.includes("ring light") || n.includes("light") || n.includes("led") || n.includes("solar")) return [{ id: "cheap", label: "Cheap", desc: "Small" }, { id: "standard", label: "Standard", desc: "10 inch" }, { id: "premium", label: "Premium", desc: "18 inch RGB" }];
  return [{ id: "cheap", label: "Cheap", desc: "Basic" }, { id: "standard", label: "Standard", desc: "Good" }, { id: "premium", label: "Premium", desc: "Best" }];
}

function getRealImage(f: any, fallback: string) {
  if (f.factory?.image) return f.factory.image;
  if (f.realImage) return f.realImage;
  if (f.factory?.link) return `https://image.thum.io/get/width/600/crop/600/${encodeURIComponent(f.factory.link)}`;
  return fallback;
}

function getAliExpressLink(productName: string) {
  return `https://www.aliexpress.com/wholesale?SearchText=${encodeURIComponent(productName)}`;
}
function getAgent1688Link(factoryLink: string | undefined, productName: string) {
  if (factoryLink && factoryLink.includes("1688.com")) return factoryLink;
  return `https://s.1688.com/selloffer/offer_search.htm?keywords=${encodeURIComponent(productName)}`;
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

// AGENT TRUST SCORE - 0-100, AliExpress cannot do this
function getAgentTrustScore(a: any) {
  let score = 50;
  if (a.isVerified) score += 30;
  if (a.hasChinaProof) score += 10;
  if (a.hasKanoProof) score += 10;
  if ((a.cheatReports || "").toString().includes("0 cheat")) score += 5;
  if (parseFloat(a.rating || "0") >= 4.5) score += 5;
  if (score > 100) score = 100;
  if (score < 0) score = 0;
  const label = score >= 85 ? "HIGHLY TRUSTED ✅" : score >= 65 ? "TRUSTED 👍" : score >= 45 ? "CHECK CAREFULLY ⚠️" : "RISKY - DO NOT USE ❌";
  const color = score >= 85 ? "bg-green-600" : score >= 65 ? "bg-green-100 text-green-700" : score >= 45 ? "bg-orange-100 text-orange-700" : "bg-red-100 text-red-700";
  return { score, label, color };
}

function buildExactMatchAgentMsg(productName: string, specs: string, qualityLabel: string, city: string, aliLink: string, agent1688Link: string, allSitesText: string) {
  return `Hello, NaijaImport. I am in ${city}, Nigeria. I found EXACT product. Find SAME product. DO NOT buy different one.

Product: ${productName}
Specs MUST MATCH: ${specs} - Quality: ${qualityLabel}

I checked price myself on these sites:
${allSitesText}

1) AliExpress Link (SEE EXACT PHOTO + PRICE): ${aliLink}
2) 1688 Link (BUY SAME here): ${agent1688Link}

⚠️ FIND BY PHOTO, NOT KEYWORD:
- Screenshot AliExpress photo.
- Open 1688 App > Tap CAMERA icon > Upload screenshot.
- 1688 will show SAME product by PHOTO.

⚠️ BEFORE YOU BUY, SEND ME:
1. Photo of 1688 product you found
2. Specs (must match above)
3. YOUR ONE TOTAL PRICE (Buying + Shipping + Customs + Delivery to ${city})

I checked price in China, Dubai, Turkey, USA, UK, India, Nigeria. Tell me which country is cheapest for this product + your ONE TOTAL price.
If I say YES, buy. If I say NO, DO NOT BUY.`;
}

export default function Home() {
  const [q, setQ] = useState("");
  const [quality, setQuality] = useState("standard");
  const [city, setCity] = useState("Kano");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [imgError, setImgError] = useState<Record<string, boolean>>({});
  const [timer, setTimer] = useState({ h: 11, m: 27, s: 30 });
  const [checks, setChecks] = useState<Record<string, { photo: boolean; specs: boolean; color: boolean; size: boolean }>>({});
  const [copied, setCopied] = useState("");
  const [checkedSites, setCheckedSites] = useState<Record<string, boolean>>({});
  const [countryFilter, setCountryFilter] = useState("All");
  // SAVED - User comes back tomorrow to check saved product again
  const [saved, setSaved] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem("naija_saved") || "[]"); } catch { return []; }
  });
  const [history, setHistory] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem("naija_history") || "[]"); } catch { return []; }
  });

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
    setLoading(true); setData(null); setImgError({}); setChecks({}); setCheckedSites({});
    // Save to history - user comes back to see what he searched
    setHistory((prev) => {
      const next = [term, ...prev.filter((x) => x !== term)].slice(0, 8);
      localStorage.setItem("naija_history", JSON.stringify(next));
      return next;
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
    const res = await fetch(`/api/search?q=${encodeURIComponent(term)}&quality=${ql}&city=${encodeURIComponent(city)}`);
    const json = await res.json(); setData(json); setLoading(false);
  }

  const toggleSave = (name: string) => {
    setSaved((prev) => {
      const next = prev.includes(name) ? prev.filter((x) => x !== name) : [name, ...prev].slice(0, 20);
      localStorage.setItem("naija_saved", JSON.stringify(next));
      return next;
    });
  };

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
  const allSites = getAllSites(q || "Mini Projector");
  const filteredSites = allSites.filter((s) => countryFilter === "All" || s.country === countryFilter);

  return (
    <div className="min-h-screen bg-white text-black pb-10">
      <div className="bg-white text-black px-4 pt-4 pb-3 sticky top-0 z-20 shadow-sm border-b">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-black tracking-tight text-black">Naija<span className="text-green-600">Import</span></h1>
            <div className="flex items-center gap-2">
              <span className="bg-gray-100 text-[11px] font-bold px-2 py-1 rounded-full">📍 {city}</span>
              <span className="bg-green-100 text-green-700 text-[11px] font-bold px-2 py-1 rounded-full">⭐ {saved.length} Saved</span>
            </div>
          </div>
          <div className="flex gap-1.5 mt-2.5 overflow-x-auto pb-1">
            {CITIES.map((c) => (
              <button key={c} onClick={() => setCity(c)} className={`whitespace-nowrap text-[11px] px-3 py-1.5 rounded-full font-bold shrink-0 ${city === c ? "bg-black text-white" : "bg-gray-100 text-gray-700"}`}>{c}</button>
            ))}
          </div>
          <p className="text-[10px] text-gray-400 mt-1">Delivering to <span className="text-black font-bold">{city}</span> • All sites, all countries, trusted agents</p>
          <div className="flex gap-2 mt-2">
            <div className="flex-1 bg-gray-100 rounded-full flex items-center px-4 py-2.5">
              <span className="text-gray-400 text-sm">🔍</span>
              <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && search()} className="flex-1 outline-none text-sm px-2 text-black bg-transparent min-w-0" placeholder="Search... e.g. earpod, iPhone, wig, abaya, perfume" />
            </div>
            <button onClick={() => search()} disabled={loading} className="bg-black text-white px-4 py-2.5 rounded-full font-bold text-sm shrink-0 flex items-center gap-1.5">
              {loading ? (<><span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>...</>) : "Search"}
            </button>
          </div>
          <p className="text-[10px] font-bold text-gray-400 mt-2.5">CHOOSE QUALITY FOR: <span className="text-black">{q || "Mini Projector"}</span></p>
          <div className="grid grid-cols-3 gap-1.5 mt-1.5">
            {QUALITIES.map((ql) => (
              <button key={ql.id} onClick={() => { setQuality(ql.id); if (q) search(q, ql.id); }} className={`text-[11px] px-1 py-2 rounded-full font-bold text-center leading-tight ${quality === ql.id ? "bg-black text-white" : "bg-gray-100 text-gray-700"}`}>{ql.label} • {ql.desc}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-3 pt-1">
        {!data && !loading && (
          <div className="bg-green-50 border border-green-100 rounded-2xl p-4 mt-3 flex items-center justify-between">
            <div>
              <p className="text-[10px] bg-green-600 text-white inline-block px-2 py-0.5 rounded-full font-bold">ALL SITES • ALL COUNTRIES • TRUSTED AGENTS • {city.toUpperCase()}</p>
              <p className="font-black text-lg leading-tight mt-2 text-black">Check Price Yourself<br />We Check Agent For You</p>
              <p className="text-xs text-gray-600 mt-1">Links are free. Trust is NOT free. We give you ALL sites + check if agent is scammer + check if product matches by photo.</p>
              <p className="text-[11px] font-bold mt-2 text-black">Ends in: <span className="bg-black text-white px-1.5 py-0.5 rounded">{String(timer.h).padStart(2, "0")}</span> : <span className="bg-black text-white px-1.5 py-0.5 rounded">{String(timer.m).padStart(2, "0")}</span> : <span className="bg-black text-white px-1.5 py-0.5 rounded">{String(timer.s).padStart(2, "0")}</span></p>
            </div>
            <div className="text-5xl shrink-0">🌍</div>
          </div>
        )}

        {/* WHY USE US - This is why user comes back, not just for link */}
        {!data && !loading && (
          <div className="bg-black text-white rounded-2xl p-4 mt-3">
            <p className="font-bold text-sm">💡 Why Use NaijaImport, Not Just Go To AliExpress Directly?</p>
            <div className="text-[11px] mt-2 space-y-1.5 leading-relaxed">
              <p>❌ AliExpress shows you product, but does NOT tell you if agent is scammer.</p>
              <p>✅ We check agent: China warehouse video + Kano shop video + Cheat reports + Trust Score 0-100.</p>
              <p>❌ AliExpress cannot tell you if 1688 product is SAME or DIFFERENT.</p>
              <p>✅ We give you Exact Match Checklist: Photo SAME? Specs SAME? Color SAME? Size SAME? + YES / NO button.</p>
              <p>❌ AliExpress cannot tell you if agent price is fair.</p>
              <p>✅ We tell you market price: If agent says ₦30,000/kg total, he is cheating. Market is ₦10,000-₦18,000/kg.</p>
              <p>❌ AliExpress forgets what you searched yesterday.</p>
              <p>✅ We SAVE your products. Tap Saved below to check again tomorrow.</p>
            </div>
          </div>
        )}

        {/* SAVED + HISTORY - User comes back for this */}
        {!data && !loading && (saved.length > 0 || history.length > 0) && (
          <div className="bg-white rounded-2xl border p-4 mt-3">
            {saved.length > 0 && (
              <>
                <p className="font-bold text-sm">⭐ My Saved Products ({saved.length}) - Tap to check price again</p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {saved.map((s) => (
                    <button key={s} onClick={() => search(s)} className="text-[11px] bg-yellow-100 px-3 py-1.5 rounded-full font-bold">⭐ {s} → Check Again</button>
                  ))}
                </div>
              </>
            )}
            {history.length > 0 && (
              <>
                <p className="font-bold text-sm mt-3">🕐 Recently Searched</p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {history.map((h) => (
                    <button key={h} onClick={() => search(h)} className="text-[11px] bg-gray-100 px-3 py-1.5 rounded-full font-bold">🔍 {h}</button>
                  ))}
                </div>
              </>
            )}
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

        {!data && !loading && (
          <div className="bg-white rounded-2xl border p-4 mt-3">
            <p className="font-bold">Best Country For Each Product</p>
            <p className="text-xs text-gray-500">Don't guess. Check right country.</p>
            <div className="text-[11px] mt-2 space-y-1">
              <p>🇨🇳 <b>China:</b> Earbuds, Projector, Gadgets, Electronics</p>
              <p>🇦🇪 <b>Dubai:</b> iPhone, Perfume, Watches, Gold</p>
              <p>🇹🇷 <b>Turkey:</b> Clothes, Abaya, Shoes, Bags</p>
              <p>🇺🇸 <b>USA:</b> Sneakers, Original Brands</p>
              <p>🇮🇳 <b>India:</b> Wigs, Hair, Medicine</p>
              <p>🇬🇧 <b>UK:</b> Thrift / Bales, Used Phones</p>
            </div>
          </div>
        )}

        {loading && (
          <div className="bg-white rounded-2xl border p-5 mt-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center shrink-0"><span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span></div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm truncate">Finding "{q}" on all sites...</p>
                <p className="text-xs text-gray-500">China + Dubai + Turkey + USA + UK + India + Nigeria • {city}</p>
              </div>
              <span className="text-[10px] bg-green-100 text-green-700 px-2 py-1 rounded-full font-bold shrink-0">LIVE</span>
            </div>
            <div className="w-full bg-gray-100 h-2 rounded-full mt-4 overflow-hidden"><div className="h-full bg-green-500 rounded-full animate-pulse" style={{ width: "70%" }}></div></div>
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
                <button onClick={() => toggleSave(q)} className={`text-[11px] px-2 py-1 rounded-full font-bold shrink-0 ${saved.includes(q) ? "bg-yellow-400 text-black" : "bg-gray-100"}`}>{saved.includes(q) ? "⭐ Saved" : "☆ Save"}</button>
              </div>
              <div className="bg-blue-50 p-3 rounded-xl mt-3">
                <p className="text-[11px] font-bold text-blue-800">ℹ️ We don't show price. Check yourself on ALL sites below. We check AGENT for you.</p>
                <p className="text-[11px] text-blue-700 mt-1 leading-relaxed">Tap each site, see live price yourself. Tick ✅ after you check. Then send best one to agent. Agent Trust Score below tells you if agent is scammer or not.</p>
              </div>
            </div>

            {/* ALL SITES - ALL COUNTRIES */}
            <div className="bg-white rounded-2xl border p-4 mt-3">
              <p className="font-bold">All Mini Import Sites - All Countries - Check Price Yourself</p>
              <p className="text-xs text-gray-500">China = Cheapest. Dubai = Phones + Perfume. Turkey = Clothes. USA = Original. India = Wigs.</p>
              <div className="flex gap-1.5 mt-3 overflow-x-auto pb-1">
                {COUNTRY_FILTERS.map((c) => (
                  <button key={c} onClick={() => setCountryFilter(c)} className={`whitespace-nowrap text-[11px] px-3 py-1.5 rounded-full font-bold shrink-0 ${countryFilter === c ? "bg-black text-white" : "bg-gray-100 text-gray-700"}`}>
                    {c === "All" ? "🌍 All" : c === "China" ? "🇨🇳 China" : c === "Dubai" ? "🇦🇪 Dubai" : c === "Turkey" ? "🇹🇷 Turkey" : c === "USA" ? "🇺🇸 USA" : c === "UK" ? "🇬🇧 UK" : c === "India" ? "🇮🇳 India" : "🇳🇬 Nigeria"}
                  </button>
                ))}
              </div>
              {filteredSites.map((s) => (
                <div key={s.name} className={`border rounded-xl p-3 mt-2 ${s.color}`}>
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex gap-2">
                      <span className="text-2xl">{s.icon}</span>
                      <div>
                        <p className="font-bold text-sm">{s.name} <span className="text-[10px] bg-black text-white px-1.5 py-0.5 rounded-full ml-1">{s.badge}</span></p>
                        <p className="text-[10px] text-gray-500">{s.type}</p>
                      </div>
                    </div>
                    <button onClick={() => setCheckedSites((prev) => ({ ...prev, [s.name]: !prev[s.name] }))} className={`text-[11px] px-2 py-1 rounded-full font-bold shrink-0 ${checkedSites[s.name] ? "bg-green-600 text-white" : "bg-white border"}`}>{checkedSites[s.name] ? "✅ Checked" : "Mark Checked"}</button>
                  </div>
                  <p className="text-[11px] text-gray-600 mt-1 leading-snug">{s.desc}</p>
                  <a href={s.link} target="_blank" className={`block text-center text-xs text-white py-2.5 rounded-lg mt-2 font-bold ${s.btn}`}>Check Price on {s.name} →</a>
                  {s.name === "1688" && <p className="text-[10px] text-orange-700 mt-1">⚠️ Don't open 1688 yourself, it blocks Nigeria. Let agent open it.</p>}
                </div>
              ))}
              <div className="bg-black text-white rounded-xl p-3 mt-3">
                <p className="font-bold text-sm">Checked {Object.values(checkedSites).filter(Boolean).length} / {allSites.length} sites?</p>
                <p className="text-xs mt-1">Example: iPhone cheaper in Dubai. Clothes cheaper in Turkey. Earbuds cheaper in China. Wigs cheaper in India.</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border p-4 mt-3">
              <p className="font-bold">Find Product - Send Best Site To Agent</p>
              <p className="text-xs text-gray-500">You checked price yourself. Now send best site to agent. Save it so you come back tomorrow.</p>
              {data.factories.map((f: any, i: number) => {
                const key = `factory-${i}`;
                const realImg = getRealImage(f, fallbackImg);
                const showFallback = imgError[key];
                const aliExpressLink = f.aliExpressLink || getAliExpressLink(q);
                const agent1688Link = f.agent1688Link || getAgent1688Link(f.factory.link, q);
                const check = checks[key] || { photo: false, specs: false, color: false, size: false };
                const allChecked = check.photo && check.specs && check.color && check.size;
                const allSitesText = allSites.map((s) => `- ${s.name} (${s.country}): ${s.link}`).join("\n");
                const exactMsg = buildExactMatchAgentMsg(f.factory.name, f.factory.specs || "", qualityLabel, city, aliExpressLink, agent1688Link, allSitesText);
                const agentLink = buildAgentLink(firstAgent, exactMsg);
                const myAgentLink = `https://wa.me/?text=${encodeURIComponent(exactMsg)}`;
                const yesMsg = `YES - BUY THIS ONE. I checked your photo. Photo SAME, Specs SAME: ${f.factory.specs || ""}, Color SAME, Size SAME. Your price is fair. Buy it now. Product: ${f.factory.name} - Deliver to ${city} in ONE price.`;
                const noMsg = `NO - WRONG PRODUCT. DO NOT BUY. Your photo is DIFFERENT. Find another one by PHOTO and send me new photo + price. Do NOT buy this one.`;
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
                        <p className="text-[11px] font-bold text-blue-600 mt-1">Check price yourself on all sites above ↑</p>
                      </div>
                    </div>
                    <p className="text-xs text-gray-600 mt-2 line-clamp-2">{f.factory.snippet}</p>
                    <button onClick={() => toggleSave(f.factory.name)} className={`w-full text-center text-xs py-2 rounded-lg font-bold mt-2 ${saved.includes(f.factory.name) ? "bg-yellow-400 text-black" : "bg-yellow-100 text-black"}`}>{saved.includes(f.factory.name) ? "⭐ Saved - Come back tomorrow to check again" : "☆ Save This Product - Check Again Tomorrow"}</button>
                    <div className="flex gap-2 mt-2">
                      <a href={aliExpressLink} target="_blank" className="flex-1 text-center text-xs bg-black text-white py-2.5 rounded-lg font-bold">Check Price on AliExpress →</a>
                      <button onClick={() => copyText(aliExpressLink, `ali-${key}`)} className="px-3 text-xs bg-gray-100 rounded-lg font-bold border">{copied === `ali-${key}` ? "Copied ✅" : "Copy Link"}</button>
                    </div>
                    <div className="flex gap-2 mt-2">
                      <a href={agentLink} target="_blank" className="flex-1 text-center text-xs bg-green-600 text-white py-2.5 rounded-lg font-bold">Send To Agent - Get His Price</a>
                    </div>
                    <a href={myAgentLink} target="_blank" className="block text-center text-[11px] text-gray-600 underline mt-1">Or Share To My Own Agent</a>
                    <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 mt-3">
                      <p className="text-[11px] font-bold">Agent Sent Photo + Price? Check EXACT MATCH:</p>
                      <p className="text-[10px] text-gray-600 mt-1">You cannot do this on AliExpress alone. This checklist saves you from wrong product.</p>
                      {([["photo", "📸 Photo SAME?"], ["specs", `⚙️ Specs SAME? - ${f.factory.specs || "Specs"}`], ["color", "🎨 Color SAME?"], ["size", "📏 Size SAME?"]] as const).map(([field, label]) => (
                        <button key={field} onClick={() => toggleCheck(key, field)} className={`flex items-center gap-2 w-full text-left text-[11px] p-2 rounded-lg mt-1 font-bold ${check[field] ? "bg-green-100 text-green-700" : "bg-white border"}`}>
                          <span className={`w-4 h-4 rounded border flex items-center justify-center text-[10px] ${check[field] ? "bg-green-600 text-white" : "bg-white"}`}>{check[field] ? "✓" : ""}</span>
                          {label}
                        </button>
                      ))}
                      <div className="flex gap-2 mt-2">
                        <a href={allChecked ? yesLink : "#"} onClick={(e) => { if (!allChecked) e.preventDefault(); }} className={`flex-1 text-center text-xs py-2.5 rounded-lg font-bold ${allChecked ? "bg-green-600 text-white" : "bg-gray-200 text-gray-400"}`}>✅ YES - Buy This One</a>
                        <a href={noLink} target="_blank" className="flex-1 text-center text-xs bg-red-600 text-white py-2.5 rounded-lg font-bold">❌ NO - Wrong Product</a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* AGENT TRUST SCORE - Why user stays */}
            <div className="bg-white rounded-2xl border p-4 mt-3 border-t-4 border-green-500">
              <p className="font-bold">Full Service Agent - Trust Score - For {city}</p>
              <p className="text-xs text-gray-600 mt-1">AliExpress cannot tell you if agent is scammer. We can. Check Trust Score before you pay.</p>
              {data.shippingAdvice && <p className="text-[11px] text-blue-800 bg-blue-50 p-2 rounded-lg mt-2">{data.shippingAdvice} • To {city}.</p>}
              {data.agents?.map((a: any, i: number) => {
                const aliLink = getAliExpressLink(q);
                const agent1688 = getAgent1688Link(best.factory.link, q);
                const allSitesText = allSites.map((s) => `- ${s.name} (${s.country}): ${s.link}`).join("\n");
                const agentMsg = buildExactMatchAgentMsg(q, best.factory.specs || "", qualityLabel, city, aliLink, agent1688, allSitesText);
                const chatLink = buildAgentLink(a, agentMsg);
                const trust = getAgentTrustScore(a);
                return (
                  <div key={i} className="border rounded-xl p-3 mt-3">
                    <div className="flex justify-between items-start gap-2">
                      <p className="font-bold text-sm">{a.name}</p>
                      <span className={`text-[10px] px-2 py-1 rounded-full font-bold shrink-0 ${trust.color}`}>{trust.label}</span>
                    </div>
                    {/* TRUST SCORE BAR */}
                    <div className="mt-2">
                      <div className="flex justify-between text-[11px] font-bold"><span>Trust Score</span><span>{trust.score}/100</span></div>
                      <div className="w-full bg-gray-100 h-2.5 rounded-full mt-1 overflow-hidden"><div className={`h-full rounded-full ${trust.score >= 85 ? "bg-green-600" : trust.score >= 65 ? "bg-green-400" : trust.score >= 45 ? "bg-orange-400" : "bg-red-500"}`} style={{ width: `${trust.score}%` }}></div></div>
                      <div className="text-[10px] mt-1 space-y-0.5">
                        <p>{a.hasChinaProof ? "✅ China warehouse proof" : "❌ No China proof - Ask for video"}</p>
                        <p>{a.hasKanoProof ? "✅ Kano shop proof" : "❌ No Kano proof - Ask for video"}</p>
                        <p>{(a.cheatReports || "").toString().includes("0 cheat") ? "✅ 0 cheat reports" : `⚠️ ${a.cheatReports}`}</p>
                        <p>⭐ Rating: {a.rating || "4.7"} • {a.reviews || "Verified by NaijaImport"}</p>
                      </div>
                    </div>
                    <div className="text-xs mt-2 space-y-1 bg-gray-50 p-2 rounded-lg">
                      <p>{a.chinaOffice || "Guangzhou, China"}</p>
                      <p>{a.kanoOffice || `${a.location || "Kano"} • Delivers to ${city}`}</p>
                      <p>📞 {a.phone} • ⭐ {a.rating || "4.7"}</p>
                    </div>
                    <div className="bg-black text-white rounded-lg p-2 mt-2">
                      <p className="text-xs font-bold">ASK AGENT FOR ONE TOTAL PRICE • To {city}</p>
                      <p className="text-[11px] mt-1">Don't trust our price. Ask agent: "What is your ONE TOTAL price?" Market: ₦10,000-₦18,000/kg total. If agent says ₦30,000/kg, he is cheating.</p>
                    </div>
                    {a.verificationChecklist && <div className="bg-green-50 p-2 rounded-lg mt-2">{a.verificationChecklist.map((v: string, vi: number) => (<p key={vi} className="text-[11px]">{v}</p>))}</div>}
                    <p className="text-[11px] text-orange-700 bg-orange-50 p-2 rounded-lg mt-2">{a.safetyAdvice || a.verifiedNote || "Test with small order first."}</p>
                    <a href={chatLink} target="_blank" className="block text-center text-xs bg-green-600 text-white py-2.5 rounded-lg mt-2 font-bold">Chat Agent - Ask His Price, Deliver To {city}</a>
                    <p className="text-[10px] text-gray-500 mt-1 text-center">You came back to NaijaImport for this Trust Score. AliExpress does not give you this.</p>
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
              <h3 className="font-black text-base">Find Products In {city}</h3>
              <span className="text-xs text-gray-500">All Sites, All Countries</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 mt-2.5">
              {TRENDING.map((p) => (
                <button key={p.name} onClick={() => search(p.name)} className="bg-white rounded-xl border overflow-hidden text-left">
                  <div className="relative">
                    <img src={p.img} alt={p.name} className="w-full h-36 object-cover" />
                    <span className="absolute top-2 right-2 bg-black/70 text-white text-[10px] px-1.5 py-0.5 rounded-full">{p.stock}</span>
                  </div>
                  <div className="p-2.5">
                    <p className="font-semibold text-[13px] leading-tight line-clamp-2 min-h-[34px]">{p.name}</p>
                    <p className="text-[11px] text-gray-500 mt-0.5">⭐ {p.rating} ({p.reviews})</p>
                    <p className="text-[11px] text-blue-600 font-bold mt-1">Check Price On All Sites →</p>
                    <button onClick={(e) => { e.stopPropagation(); toggleSave(p.name); }} className="text-[11px] font-bold mt-1">{saved.includes(p.name) ? "⭐ Saved" : "☆ Save"}</button>
                  </div>
                </button>
              ))}
            </div>
            <div className="bg-white rounded-2xl border p-4 mt-4">
              <p className="font-bold text-sm">How It Works? Why You Will Come Back</p>
              <p className="text-xs text-gray-600 mt-1 leading-relaxed">1. Search product.<br />2. We show ALL sites - China, Dubai, Turkey, USA, UK, India, Nigeria. You check price yourself.<br />3. You SAVE product - Come back tomorrow to check again.<br />4. We show Agent Trust Score 0-100 - You know if agent is scammer or not.<br />5. Send best one to agent. Agent buys SAME by PHOTO, sends you photo + his price. You tap YES or NO.<br /><br />Links are free. Trust is NOT free. That's why you come back to NaijaImport.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
