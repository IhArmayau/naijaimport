"use client";
import { useState } from "react";

const TRENDING = [
  { name: "Mini Projector", img: "https://images.unsplash.com/photo-1593784991095-a205069470b6?w=500&q=80", tag: "HOT", tagColor: "bg-red-100 text-red-700", kano: "₦85,000", icon: "📽️" },
  { name: "Wireless Earbuds", img: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&q=80", tag: "TRENDING", tagColor: "bg-orange-100 text-orange-700", kano: "₦18,000", icon: "🎧" },
  { name: "Smart Watch", img: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=500&q=80", tag: "BEST SELLER", tagColor: "bg-green-100 text-green-700", kano: "₦35,000", icon: "⌚" },
  { name: "Ring Light", img: "https://images.unsplash.com/photo-1598550476439-6847785fcea6?w=500&q=80", tag: "FOR VENDORS", tagColor: "bg-blue-100 text-blue-700", kano: "₦22,000", icon: "💡" },
  { name: "Power Bank 20000mAh", img: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=500&q=80", tag: "EVERYDAY", tagColor: "bg-gray-100 text-gray-700", kano: "₦28,000", icon: "🔋" },
  { name: "Hair Clipper", img: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=500&q=80", tag: "BARBERS BUY", tagColor: "bg-purple-100 text-purple-700", kano: "₦25,000", icon: "✂️" },
  { name: "Bluetooth Speaker", img: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500&q=80", tag: "PARTY", tagColor: "bg-pink-100 text-pink-700", kano: "₦30,000", icon: "🔊" },
  { name: "LED Strip Light", img: "https://images.unsplash.com/photo-1550684376-efcbd6e3f031?w=500&q=80", tag: "DECOR", tagColor: "bg-yellow-100 text-yellow-700", kano: "₦12,000", icon: "✨" },
];

const SUGGESTIONS = [
  { name: "Mini Projector", icon: "📽️" },
  { name: "Wireless Earbuds", icon: "🎧" },
  { name: "Smart Watch", icon: "⌚" },
  { name: "Ring Light", icon: "💡" },
  { name: "Power Bank", icon: "🔋" },
  { name: "Hair Clipper", icon: "✂️" },
  { name: "Bluetooth Speaker", icon: "🔊" },
  { name: "Solar Light", icon: "☀️" },
];

// Helper: get real 1688 image - 1. Live image from backend, 2. Real screenshot of 1688 page, 3. Fallback
function getRealImage(f: any, fallback: string) {
  if (f.factory?.image) return f.factory.image;
  if (f.realImage) return f.realImage;
  if (f.factory?.link) return `https://image.thum.io/get/width/600/crop/600/${encodeURIComponent(f.factory.link)}`;
  return fallback;
}

// Helper: Build WhatsApp link WITH agent number - FIXED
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

export default function Home() {
  const [q, setQ] = useState("");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [imgError, setImgError] = useState<Record<string, boolean>>({});

  async function search(query?: string) {
    const term = query || q;
    if (!term) return;
    setQ(term);
    setLoading(true); setData(null); setImgError({});
    window.scrollTo({ top: 0, behavior: "smooth" });
    const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`);
    const json = await res.json(); setData(json); setLoading(false);
  }

  const best = data?.factories?.[0];
  const fallbackImg = TRENDING.find((t) => t.name.toLowerCase() === q.toLowerCase())?.img || TRENDING[0].img;
  const firstAgent = data?.agents?.[0];

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-black pb-10">
      <div className="bg-black text-white px-4 py-4 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-black tracking-tight">🇳🇬 Naija<span className="text-green-400">Import</span></h1>
            <p className="text-[11px] text-gray-300">Check 1688 price before you pay any agent</p>
          </div>
          <span className="bg-green-500 text-[11px] font-bold px-2 py-1 rounded-full">LIVE • 1688</span>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4">
        {/* SEARCH */}
        <div className="bg-white rounded-2xl shadow p-4 mt-4">
          <h2 className="font-bold text-lg">What do you want to import?</h2>
          <p className="text-xs text-gray-500 mt-1">We check real 1688 factory price + shipping + customs + agent fee, vs Kano price.</p>
          <div className="flex gap-2 mt-3">
            <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && search()} className="flex-1 border border-gray-300 bg-white rounded-xl px-4 py-3 outline-none text-sm" placeholder="e.g. Mini Projector..." />
            <button onClick={() => search()} disabled={loading} className="bg-black text-white px-5 py-3 rounded-xl font-bold text-sm shrink-0 flex items-center gap-2 disabled:opacity-70">
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  Searching...
                </>
              ) : "Search"}
            </button>
          </div>
          {/* PROFESSIONAL SUGGESTIONS - Icon + Short Name, No 🔍 Spam */}
          <p className="text-[11px] font-bold text-gray-400 mt-4 mb-2 tracking-wide">POPULAR SEARCHES</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button key={s.name} onClick={() => search(s.name)} className="text-xs bg-white border border-gray-200 shadow-sm hover:bg-black hover:text-white px-3 py-2 rounded-full font-semibold flex items-center gap-1.5 transition">
                <span>{s.icon}</span> {s.name}
              </button>
            ))}
          </div>
        </div>

        {/* PROFESSIONAL LOADING - Spinner + Progress + Skeleton */}
        {loading && (
          <div className="bg-white rounded-2xl shadow p-5 mt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center shrink-0">
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm truncate">Searching 1688 Live for "{q}"...</p>
                <p className="text-xs text-gray-500">Checking factories • Prices • Agents</p>
              </div>
              <span className="text-[10px] bg-green-100 text-green-700 px-2 py-1 rounded-full font-bold animate-pulse shrink-0">LIVE</span>
            </div>
            <div className="w-full bg-gray-100 h-2 rounded-full mt-4 overflow-hidden">
              <div className="h-full bg-green-500 rounded-full animate-pulse" style={{ width: "70%" }}></div>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="h-24 bg-gray-100 rounded-xl animate-pulse"></div>
              <div className="h-24 bg-gray-100 rounded-xl animate-pulse"></div>
            </div>
            <p className="text-center text-[11px] text-gray-400 mt-3">Real data takes 3-4 seconds. Please wait...</p>
          </div>
        )}

        {data?.error && <p className="mt-4 p-4 bg-red-100 rounded-xl text-sm">Error: {data.error}</p>}

        {data && !data.error && best && (
          <div className="mt-4">
            <div className={`p-4 rounded-2xl ${data.shouldImport ? "bg-green-100 border border-green-300" : "bg-red-100 border border-red-300"}`}>
              <p className="font-black text-lg">{data.shouldImport ? "✅ Import is cheaper" : "❌ Don't import, buy in Kano"}</p>
              <div className="grid grid-cols-3 gap-2 mt-3 text-center">
                <div className="bg-white rounded-xl p-2"><p className="text-[10px] text-gray-500">1688 TOTAL</p><p className="font-bold text-sm">₦{best.calc.total.toLocaleString()}</p></div>
                <div className="bg-white rounded-xl p-2"><p className="text-[10px] text-gray-500">KANO PRICE</p><p className="font-bold text-sm">₦{data.nigeria.kano.toLocaleString()}</p></div>
                <div className="bg-black text-white rounded-xl p-2"><p className="text-[10px] text-gray-300">YOU SAVE</p><p className="font-bold text-sm text-green-400">₦{data.saveVsKano.toLocaleString()}</p></div>
              </div>
              <p className="text-[11px] text-gray-600 mt-2">Rate: 1 Yuan = ₦{data.rate} | Source: {data.source}</p>
              <p className="text-[11px] text-orange-700 mt-1">⚠️ {data.warning}</p>
            </div>

            <div className="bg-white rounded-2xl shadow p-4 mt-4">
              <p className="font-bold">🏭 Factory Comparison - Real 1688 Images</p>
              <p className="text-xs text-gray-500">Tap image to open real 1688 page</p>
              {data.factories.map((f: any, i: number) => {
                const key = `factory-${i}`;
                const realImg = getRealImage(f, fallbackImg);
                const showFallback = imgError[key];
                const msg = `Hello, I want to import this from 1688: ${f.factory.name} - ${f.factory.link} - Total est ₦${f.calc.total.toLocaleString()} from NaijaImport`;
                const agentLink = buildAgentLink(firstAgent, msg);
                const myAgentLink = `https://wa.me/?text=${encodeURIComponent(msg)}`;
                return (
                  <div key={i} className="border rounded-xl p-3 mt-3">
                    <div className="flex gap-3 items-start">
                      <a href={f.factory.link} target="_blank" className="shrink-0 relative">
                        <img
                          src={showFallback ? fallbackImg : realImg}
                          onError={() => setImgError((prev) => ({ ...prev, [key]: true }))}
                          alt={f.factory.name}
                          className="w-28 h-28 object-cover rounded-xl border"
                        />
                        <span className="absolute -top-1 -left-1 bg-black text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">{i === 0 ? "🥇" : i === 1 ? "🥈" : "🥉"}</span>
                      </a>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm leading-tight line-clamp-2">{f.factory.name}</p>
                        <p className="text-[11px] text-gray-600 mt-1">📍 {f.factory.location} | 🏭 {f.factory.type} | {f.factory.years ? `${f.factory.years} Years` : "Years unknown"} | {f.factory.badge}</p>
                        <p className="text-xs font-bold mt-1">TOTAL: <span className="text-green-600">₦{f.calc.total.toLocaleString()}</span></p>
                        <p className="text-[10px] text-gray-400 mt-0.5">{showFallback ? "Preview image • Tap to see real 1688" : "✓ Real 1688 product image"}</p>
                      </div>
                    </div>
                    <p className="text-xs text-gray-600 mt-2 line-clamp-2">{f.factory.snippet}</p>
                    <div className="text-xs mt-2 bg-gray-50 p-2 rounded-lg space-y-1">
                      <p>Factory: ¥{f.factory.yuanPrice} = ₦{f.calc.factory.toLocaleString()} | Shipping: ₦{f.calc.shipping.toLocaleString()} | Customs: ₦{f.calc.customs.toLocaleString()}</p>
                      <p>Agent: ₦{f.calc.agentFee.toLocaleString()} + Lagos-Kano: ₦{f.calc.lagosToKano.toLocaleString()} + Bank: ₦{f.calc.bankCharge.toLocaleString()}</p>
                      <p className="font-bold">TOTAL: ₦{f.calc.total.toLocaleString()}</p>
                    </div>
                    <div className="flex gap-2 mt-2">
                      <a href={f.factory.link} target="_blank" className="flex-1 text-center text-xs bg-black text-white py-2 rounded-lg font-bold">View Real on 1688</a>
                      <a href={agentLink} target="_blank" className="flex-1 text-center text-xs bg-green-600 text-white py-2 rounded-lg font-bold">📲 Send To Agent {firstAgent ? `(${firstAgent.name.split(" ")[0]})` : ""}</a>
                    </div>
                    <a href={myAgentLink} target="_blank" className="block text-center text-[11px] text-gray-600 underline mt-2">📤 Or Share To My Own Agent (choose from contacts)</a>
                    {firstAgent && <p className="text-center text-[10px] text-gray-400 mt-1">Sending to: {firstAgent.name} • {firstAgent.phone}</p>}
                  </div>
                );
              })}
            </div>

            <div className="bg-blue-50 border rounded-2xl p-4 mt-4">
              <p className="font-bold">🤝 Verified Agents Found</p>
              {data.agents.length === 0 && <p className="text-sm mt-2">No agents found, try again.</p>}
              {data.agents.map((a: any, i: number) => (
                <div key={i} className="border bg-white rounded-xl p-3 mt-2">
                  <p className="font-bold text-sm">{a.name}</p>
                  <p className="text-xs">📍 {a.location} | 📞 {a.phone}</p>
                  <p className="text-xs text-gray-600 mt-1">{a.snippet}</p>
                  <p className="text-xs">{a.cheatReports}</p>
                  <p className="text-xs text-orange-700">{a.verifiedNote}</p>
                  <a href={a.whatsapp} target="_blank" className="block text-center text-xs bg-green-600 text-white py-2 rounded-lg mt-2 font-bold">Chat Agent - Ask For Shipping Price</a>
                  <a href={a.sourceUrl} target="_blank" className="block text-center text-xs underline mt-1">View Source</a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PROFESSIONAL TRENDING - Bigger Image, Clean Badge */}
        <div className="mt-6">
          <div className="flex justify-between items-center">
            <h3 className="font-black text-lg">Trending In Kano</h3>
            <span className="text-xs text-gray-500">Tap to check price</span>
          </div>
          <p className="text-xs text-gray-500">What mini importers are buying this week</p>
          <div className="grid grid-cols-2 gap-3 mt-3">
            {TRENDING.map((p) => (
              <button key={p.name} onClick={() => search(p.name)} className="bg-white rounded-2xl shadow overflow-hidden text-left hover:shadow-lg transition">
                <div className="relative">
                  <img src={p.img} alt={p.name} className="w-full h-32 object-cover" />
                  <span className={`absolute top-2 left-2 text-[10px] px-2 py-1 rounded-full font-bold ${p.tagColor}`}>{p.tag}</span>
                </div>
                <div className="p-3">
                  <p className="font-bold text-sm leading-tight flex items-center gap-1"><span>{p.icon}</span> {p.name}</p>
                  <p className="text-[11px] text-gray-500 mt-1">Kano: {p.kano}</p>
                  <p className="text-[11px] text-green-600 font-bold mt-1">Check 1688 Price →</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow p-4 mt-6">
          <p className="font-bold">How It Works - 3 Steps</p>
          <p className="text-xs mt-2">1️⃣ Tap trending product or search • 2️⃣ See real 1688 image + total vs Kano price • 3️⃣ Tap Send To Agent</p>
          <p className="text-[11px] text-orange-700 bg-orange-50 p-2 rounded-lg mt-3">⚠️ Never pay agent without checking 1688 price here first. If agent price is 2x higher than here, ask him why.</p>
        </div>
      </div>
    </div>
  );
}
