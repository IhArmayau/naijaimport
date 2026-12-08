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

const QUALITIES = [
  { id: "cheap", label: "Cheap", desc: "720p • Low Price" },
  { id: "standard", label: "Standard", desc: "1080p • Balanced" },
  { id: "premium", label: "Premium", desc: "1080p • 5000 Lumens" },
];

function getRealImage(f: any, fallback: string) {
  if (f.factory?.image) return f.factory.image;
  if (f.realImage) return f.realImage;
  if (f.factory?.link) return `https://image.thum.io/get/width/600/crop/600/${encodeURIComponent(f.factory.link)}`;
  return fallback;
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

export default function Home() {
  const [q, setQ] = useState("");
  const [quality, setQuality] = useState("standard");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [imgError, setImgError] = useState<Record<string, boolean>>({});

  async function search(query?: string, qualityOverride?: string) {
    const term = query || q;
    if (!term) return;
    const ql = qualityOverride || quality;
    setQ(term);
    setLoading(true); setData(null); setImgError({});
    window.scrollTo({ top: 0, behavior: "smooth" });
    const res = await fetch(`/api/search?q=${encodeURIComponent(term)}&quality=${ql}`);
    const json = await res.json(); setData(json); setLoading(false);
  }

  const best = data?.factories?.[0];
  const fallbackImg = TRENDING.find((t) => t.name.toLowerCase() === q.toLowerCase())?.img || TRENDING[0].img;
  const firstAgent = data?.agents?.[0];
  const comparison = data?.comparison || [];
  const verdict = data?.verdict;

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-black pb-10">
      <div className="bg-black text-white px-4 py-4 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-black tracking-tight">🇳🇬 Naija<span className="text-green-400">Import</span></h1>
            <p className="text-[11px] text-gray-300">Check 1688 price before you pay any agent • One Full Agent Does All</p>
          </div>
          <span className="bg-green-500 text-[11px] font-bold px-2 py-1 rounded-full">LIVE • 1688</span>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-2xl shadow p-4 mt-4">
          <h2 className="font-bold text-lg">What do you want to import?</h2>
          <p className="text-xs text-gray-500 mt-1">We check real 1688 factory price + full service agent price (Buying + Shipping + Customs + Delivery), vs Jumia / Kano.</p>
          <div className="flex gap-2 mt-3">
            <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && search()} className="flex-1 border border-gray-300 bg-white rounded-xl px-4 py-3 outline-none text-sm" placeholder="e.g. Mini Projector..." />
            <button onClick={() => search()} disabled={loading} className="bg-black text-white px-5 py-3 rounded-xl font-bold text-sm shrink-0 flex items-center gap-2 disabled:opacity-70">
              {loading ? (<><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>Searching...</>) : "Search"}
            </button>
          </div>
          <p className="text-[11px] font-bold text-gray-400 mt-4 mb-2 tracking-wide">CHOOSE QUALITY - SAME PRODUCT, DIFFERENT PIXEL</p>
          <div className="grid grid-cols-3 gap-2">
            {QUALITIES.map((ql) => (
              <button key={ql.id} onClick={() => { setQuality(ql.id); if (q) search(q, ql.id); }} className={`border rounded-xl p-2 text-left ${quality === ql.id ? "bg-black text-white border-black" : "bg-white border-gray-200"}`}>
                <p className="font-bold text-xs">{ql.label}</p>
                <p className={`text-[10px] ${quality === ql.id ? "text-gray-300" : "text-gray-500"}`}>{ql.desc}</p>
              </button>
            ))}
          </div>
          <p className="text-[11px] font-bold text-gray-400 mt-4 mb-2 tracking-wide">POPULAR SEARCHES</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button key={s.name} onClick={() => search(s.name)} className="text-xs bg-white border border-gray-200 shadow-sm hover:bg-black hover:text-white px-3 py-2 rounded-full font-semibold flex items-center gap-1.5 transition">
                <span>{s.icon}</span> {s.name}
              </button>
            ))}
          </div>
        </div>

        {loading && (
          <div className="bg-white rounded-2xl shadow p-5 mt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center shrink-0"><span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span></div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm truncate">Searching 1688 + Jumia + Full Agent for "{q}"...</p>
                <p className="text-xs text-gray-500">Checking price • Specs • Ratings • Agent Verify</p>
              </div>
              <span className="text-[10px] bg-green-100 text-green-700 px-2 py-1 rounded-full font-bold animate-pulse shrink-0">LIVE</span>
            </div>
            <div className="w-full bg-gray-100 h-2 rounded-full mt-4 overflow-hidden"><div className="h-full bg-green-500 rounded-full animate-pulse" style={{ width: "70%" }}></div></div>
            <div className="grid grid-cols-2 gap-3 mt-4"><div className="h-24 bg-gray-100 rounded-xl animate-pulse"></div><div className="h-24 bg-gray-100 rounded-xl animate-pulse"></div></div>
            <p className="text-center text-[11px] text-gray-400 mt-3">Comparing price + description + rating + agent. 4-6 seconds...</p>
          </div>
        )}

        {data?.error && <p className="mt-4 p-4 bg-red-100 rounded-xl text-sm">Error: {data.error}</p>}

        {data && !data.error && best && (
          <div className="mt-4">
            <div className={`p-4 rounded-2xl ${data.shouldImport ? "bg-green-100 border border-green-300" : "bg-red-100 border border-red-300"}`}>
              <p className="font-black text-lg">{data.shouldImport ? "✅ Import is cheaper" : "❌ Don't import, buy in Nigeria"}</p>
              <div className="grid grid-cols-3 gap-2 mt-3 text-center">
                <div className="bg-white rounded-xl p-2"><p className="text-[10px] text-gray-500">1688 TOTAL</p><p className="font-bold text-sm">₦{best.calc.total.toLocaleString()}</p></div>
                <div className="bg-white rounded-xl p-2"><p className="text-[10px] text-gray-500">NIGERIA PRICE</p><p className="font-bold text-sm">₦{data.nigeria.kano.toLocaleString()}</p></div>
                <div className="bg-black text-white rounded-xl p-2"><p className="text-[10px] text-gray-300">YOU SAVE</p><p className="font-bold text-sm text-green-400">₦{data.saveVsKano.toLocaleString()}</p></div>
              </div>
              <p className="text-[11px] text-gray-600 mt-2">Rate: 1 Yuan = ₦{data.rate} | Source: {data.source}</p>
              <p className="text-[11px] text-orange-700 mt-1">⚠️ {data.warning}</p>
            </div>

            {comparison.length > 0 && (
              <div className="bg-white rounded-2xl shadow p-4 mt-4">
                <p className="font-bold">⚖️ Compare - Price + Description + Which Is Best</p>
                <p className="text-xs text-gray-500">We checked same product on 1688, Jumia & Konga. Not just price, check quality too.</p>
                {comparison.map((c: any, i: number) => (
                  <div key={i} className={`border rounded-xl p-3 mt-3 ${c.isBest ? "border-green-500 bg-green-50" : ""}`}>
                    <div className="flex justify-between items-start">
                      <p className="font-bold text-sm">{c.store} {c.isBest ? "🏆 BEST" : ""}</p>
                      <span className="bg-black text-white text-[11px] px-2 py-1 rounded-full font-bold">₦{c.price?.toLocaleString?.() || c.price}</span>
                    </div>
                    <p className="text-xs text-gray-700 mt-2 leading-relaxed">{c.description || c.title}</p>
                    <div className="flex flex-wrap gap-2 mt-2 text-[11px]">
                      {c.rating && <span className="bg-yellow-100 px-2 py-0.5 rounded-full font-bold">⭐ {c.rating} {c.reviews ? `(${c.reviews} reviews)` : ""}</span>}
                      {c.sold && <span className="bg-blue-100 px-2 py-0.5 rounded-full">Sold: {c.sold}</span>}
                      {c.delivery && <span className="bg-gray-100 px-2 py-0.5 rounded-full">🚚 {c.delivery}</span>}
                      {c.specs && <span className="bg-purple-100 px-2 py-0.5 rounded-full">{c.specs}</span>}
                    </div>
                    {c.goodComment && <p className="text-[11px] text-green-700 bg-green-50 p-2 rounded-lg mt-2">💬 Good: "{c.goodComment}"</p>}
                    {c.badComment && <p className="text-[11px] text-red-700 bg-red-50 p-2 rounded-lg mt-1">⚠️ Bad: "{c.badComment}"</p>}
                    {c.whyBest && <p className="text-xs font-bold mt-2">✅ Why Best: {c.whyBest}</p>}
                    {c.whyNot && <p className="text-xs text-gray-600 mt-1">❌ {c.whyNot}</p>}
                    {c.link && <a href={c.link} target="_blank" className="block text-center text-xs bg-black text-white py-2 rounded-lg mt-2 font-bold">View on {c.store} →</a>}
                  </div>
                ))}
                {verdict && (
                  <div className="bg-black text-white rounded-xl p-3 mt-3">
                    <p className="font-bold text-sm">🏆 Verdict</p>
                    <p className="text-xs mt-1 leading-relaxed">{verdict}</p>
                  </div>
                )}
              </div>
            )}

            <div className="bg-white rounded-2xl shadow p-4 mt-4">
              <p className="font-bold">🏭 Factory Comparison - Real 1688 Images + Feedback</p>
              <p className="text-xs text-gray-500">Tap image to open real 1688 page. Check rating + comments before you pay.</p>
              {data.factories.map((f: any, i: number) => {
                const key = `factory-${i}`;
                const realImg = getRealImage(f, fallbackImg);
                const showFallback = imgError[key];
                const msg = `Hello, I am using NaijaImport Full Service (Option B). I want to import this from 1688: ${f.factory.name} - ${f.factory.link} - Total est ₦${f.calc.total.toLocaleString()} - Specs: ${f.factory.specs || ""} - Please buy + ship + clear + deliver to Kano for me in ONE price. No hidden charges.`;
                const agentLink = buildAgentLink(firstAgent, msg);
                const myAgentLink = `https://wa.me/?text=${encodeURIComponent(msg)}`;
                return (
                  <div key={i} className="border rounded-xl p-3 mt-3">
                    <div className="flex gap-3 items-start">
                      <a href={f.factory.link} target="_blank" className="shrink-0 relative">
                        <img src={showFallback ? fallbackImg : realImg} onError={() => setImgError((prev) => ({ ...prev, [key]: true }))} alt={f.factory.name} className="w-28 h-28 object-cover rounded-xl border" />
                        <span className="absolute -top-1 -left-1 bg-black text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">{i === 0 ? "🥇" : i === 1 ? "🥈" : "🥉"}</span>
                      </a>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm leading-tight line-clamp-2">{f.factory.name}</p>
                        <p className="text-[11px] text-gray-600 mt-1">📍 {f.factory.location} | 🏭 {f.factory.type} | {f.factory.years ? `${f.factory.years} Years` : "Years unknown"} | {f.factory.badge}</p>
                        {(f.factory.rating || f.factory.specs) && <p className="text-[11px] mt-1">⭐ {f.factory.rating || "No rating"} {f.factory.sold ? `• Sold: ${f.factory.sold}` : ""} {f.factory.specs ? `• ${f.factory.specs}` : ""}</p>}
                        <p className="text-xs font-bold mt-1">TOTAL: <span className="text-green-600">₦{f.calc.total.toLocaleString()}</span></p>
                        <p className="text-[10px] text-gray-400 mt-0.5">{showFallback ? "Preview image • Tap to see real 1688" : "✓ Real 1688 product image"}</p>
                      </div>
                    </div>
                    <p className="text-xs text-gray-600 mt-2 line-clamp-2">{f.factory.snippet}</p>
                    {(f.factory.goodComment || f.factory.badComment) && (
                      <div className="mt-2 space-y-1">
                        {f.factory.goodComment && <p className="text-[11px] text-green-700 bg-green-50 p-2 rounded-lg">💬 Buyer: "{f.factory.goodComment}"</p>}
                        {f.factory.badComment && <p className="text-[11px] text-red-700 bg-red-50 p-2 rounded-lg">⚠️ Buyer Complaint: "{f.factory.badComment}"</p>}
                      </div>
                    )}
                    <div className="text-xs mt-2 bg-gray-50 p-2 rounded-lg space-y-1">
                      <p>Factory: ¥{f.factory.yuanPrice} = ₦{f.calc.factory.toLocaleString()} | Shipping: ₦{f.calc.shipping.toLocaleString()} | Customs: ₦{f.calc.customs.toLocaleString()}</p>
                      <p>Agent: ₦{f.calc.agentFee.toLocaleString()} + Lagos-Kano: ₦{f.calc.lagosToKano.toLocaleString()} + Bank: ₦{f.calc.bankCharge.toLocaleString()}</p>
                      <p className="font-bold">TOTAL: ₦{f.calc.total.toLocaleString()}</p>
                    </div>
                    <div className="flex gap-2 mt-2">
                      <a href={f.factory.link} target="_blank" className="flex-1 text-center text-xs bg-black text-white py-2 rounded-lg font-bold">View Real on 1688</a>
                      <a href={agentLink} target="_blank" className="flex-1 text-center text-xs bg-green-600 text-white py-2 rounded-lg font-bold">📲 Send To Full Agent {firstAgent ? `(${firstAgent.name.split(" ")[0]})` : ""}</a>
                    </div>
                    <a href={myAgentLink} target="_blank" className="block text-center text-[11px] text-gray-600 underline mt-2">📤 Or Share To My Own Full Agent (choose from contacts)</a>
                    {firstAgent && <p className="text-center text-[10px] text-gray-400 mt-1">Sending to: {firstAgent.name} • {firstAgent.phone}</p>}
                  </div>
                );
              })}
            </div>

            {/* B ONLY: FULL SERVICE AGENTS - ONE AGENT DOES EVERYTHING */}
            <div className="bg-gradient-to-b from-blue-50 to-white border border-blue-200 rounded-2xl p-4 mt-4">
              <p className="font-bold">🏆 Full Service Agents - Option B - One Agent Does Everything</p>
              <p className="text-xs text-gray-600 mt-1">One agent buys in China + ships + clears customs + delivers to Kano. One payment. No hidden charges. One person to hold.</p>
              {data.shippingAdvice && <p className="text-[11px] text-blue-800 bg-blue-100 p-2 rounded-lg mt-2">💰 {data.shippingAdvice}</p>}
              {(!data.agents || data.agents.length === 0) && <p className="text-sm mt-2">No full service agents found, try again.</p>}
              {data.agents?.map((a: any, i: number) => {
                const agentMsg = `Hello ${a.name}, I am using NaijaImport Full Service (Option B). I want you to do EVERYTHING for me: Buy from 1688 + Ship + Clear Customs + Deliver to Kano in ONE price. Product: ${q} - Link: ${best.factory.link} - Total est ₦${best.calc.total.toLocaleString()}. Please confirm your ONE TOTAL PRICE per kg and send video of your China warehouse + Kano shop with your face.`;
                const chatLink = buildAgentLink(a, agentMsg);
                return (
                  <div key={i} className={`border bg-white rounded-xl p-3 mt-3 ${a.isVerified ? "border-green-500" : "border-orange-300"}`}>
                    <div className="flex justify-between items-start">
                      <p className="font-bold text-sm">{a.name}</p>
                      <span className={`text-[10px] px-2 py-1 rounded-full font-bold ${a.isVerified ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"}`}>{a.isVerified ? "✅ VERIFIED FULL" : "⚠️ CHECK PROOF"}</span>
                    </div>
                    <p className="text-[11px] font-bold mt-1 text-blue-700">{a.typeLabel || "🏆 FULL SERVICE - One Agent Does Everything"}</p>
                    <div className="bg-gray-50 rounded-lg p-2 mt-2 space-y-1 text-xs">
                      <p>{a.chinaOffice || "🇨🇳 Guangzhou, China - WeChat + Warehouse"}</p>
                      <p>{a.kanoOffice || `🇳🇬 ${a.location || "Kano"} - Shop + WhatsApp`}</p>
                      <p>📞 {a.phone} | 📍 {a.location}</p>
                    </div>
                    {/* ONE TOTAL PRICE - B */}
                    <div className="bg-black text-white rounded-lg p-2 mt-2">
                      <p className="text-xs font-bold">💰 ONE TOTAL PRICE</p>
                      <p className="text-[11px] mt-1">{a.priceDetail || `₦${a.totalPricePerKg?.toLocaleString()}/kg TOTAL`}</p>
                      <p className="text-[11px] text-gray-300 mt-1">{a.priceBreakdown || "Includes: Buying + Shipping + Customs + Lagos-Kano Delivery. No hidden charges."}</p>
                      <p className={`text-[11px] font-bold mt-1 ${a.priceColor === "red" ? "text-red-400" : a.priceColor === "orange" ? "text-orange-400" : "text-green-400"}`}>Price: {a.priceVerdict || "FAIR"}</p>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2 text-[11px]">
                      {a.rating && <span className="bg-yellow-100 px-2 py-0.5 rounded-full font-bold">⭐ {a.rating} {a.reviews ? `(${a.reviews})` : ""}</span>}
                      <span className="bg-blue-100 px-2 py-0.5 rounded-full">{a.cheatReports || "0 cheat reports"}</span>
                    </div>
                    <p className="text-xs text-gray-600 mt-2">{a.snippet}</p>
                    {/* VERIFICATION CHECKLIST - B */}
                    {a.verificationChecklist && (
                      <div className="bg-green-50 rounded-lg p-2 mt-2">
                        <p className="text-[11px] font-bold">✅ Verification Checklist - Must Have Both:</p>
                        {a.verificationChecklist.map((v: string, vi: number) => (
                          <p key={vi} className="text-[11px] mt-0.5">{v}</p>
                        ))}
                      </div>
                    )}
                    <p className="text-xs text-orange-700 bg-orange-50 p-2 rounded-lg mt-2">{a.safetyAdvice || a.verifiedNote || "Test with small order ₦10,000 first."}</p>
                    <a href={chatLink} target="_blank" className="block text-center text-xs bg-green-600 text-white py-2.5 rounded-lg mt-2 font-bold">💬 Chat Full Agent - Send 1688 Link + Ask For ONE Price</a>
                    {a.sourceUrl && <a href={a.sourceUrl} target="_blank" className="block text-center text-xs underline mt-1">View Source</a>}
                  </div>
                );
              })}
              {data.agentSafetyTip && <p className="text-[11px] text-red-700 bg-red-50 p-2 rounded-lg mt-3">⚠️ {data.agentSafetyTip}</p>}
            </div>
          </div>
        )}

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
          <p className="font-bold">How It Works - B Full Service - 3 Steps</p>
          <p className="text-xs mt-2">1️⃣ Search product + Choose quality • 2️⃣ See 1688 total vs Jumia + Full Agent price • 3️⃣ Tap Chat Full Agent - He buys + ships + clears + delivers to Kano in ONE price</p>
          <p className="text-[11px] text-orange-700 bg-orange-50 p-2 rounded-lg mt-3">⚠️ B Safety: Ask agent to send China warehouse video + Kano shop video with SAME face. Test with ₦10,000 small order first. Never send big money first.</p>
        </div>
      </div>
    </div>
  );
}
