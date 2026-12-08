"use client";
import { useState } from "react";
export default function Home() {
  const [q, setQ] = useState("Mini Projector");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  async function search() {
    setLoading(true); setData(null);
    const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
    const json = await res.json(); setData(json); setLoading(false);
  }
  return (
    <div className="min-h-screen bg-gray-100 p-4 text-black">
      <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow p-6 text-black">
        <h1 className="text-2xl font-bold">Kano Mini Importation Bot</h1>
        <p className="text-gray-700 text-sm mt-1">Bot searches 1688 via Tavily, finds factory + company info, calculates After All Expensive vs Kano.</p>
        <div className="flex gap-2 mt-4">
          <input value={q} onChange={(e) => setQ(e.target.value)} className="flex-1 border border-gray-300 bg-white text-black rounded-xl px-4 py-3 outline-none" placeholder="Mini Projector..." />
          <button onClick={search} className="bg-black text-white px-6 py-3 rounded-xl font-bold shrink-0">{loading ? "Searching 1688..." : "Search"}</button>
        </div>
        {loading && <p className="mt-6 text-center text-sm">🔍 Searching 1688 via Tavily... 5-10 seconds...</p>}
        {data?.error && <p className="mt-6 p-4 bg-red-100 rounded-xl text-sm">Error: {data.error}</p>}
        {data && !data.error && (
          <div className="mt-6">
            <div className={`p-4 rounded-xl ${data.shouldImport ? "bg-green-200" : "bg-red-200"}`}>
              <p className="font-bold">{data.shouldImport ? "✅ Import is cheaper" : "❌ Don't import, buy in Kano"}</p>
              <p className="text-sm">1688 Total: ₦{data.factories[0].calc.total.toLocaleString()} | Kano: ₦{data.nigeria.kano.toLocaleString()} | Lagos: ₦{data.nigeria.lagos.toLocaleString()}</p>
              <p className="text-sm font-bold">You Save: ₦{data.saveVsKano.toLocaleString()} vs Kano</p>
              <p className="text-xs text-gray-600">Rate: 1 Yuan = ₦{data.rate} | Source: {data.source}</p>
              <p className="text-xs text-orange-700 mt-1">⚠️ {data.warning}</p>
            </div>
            {data.factories.map((f: any, i: number) => (
              <div key={i} className="border rounded-xl p-4 mt-3">
                <p className="font-bold">{f.factory.name}</p>
                <p className="text-xs text-gray-600">📍 {f.factory.location} | 🏭 {f.factory.type} | {f.factory.years ? `${f.factory.years} Years` : "Years unknown"} | {f.factory.badge}</p>
                <p className="text-xs text-gray-600 mt-1">{f.factory.snippet}</p>
                <div className="text-sm mt-3 bg-gray-50 p-3 rounded-lg space-y-1">
                  <p>1688: ¥{f.factory.yuanPrice} = ₦{f.calc.factory.toLocaleString()}</p>
                  <p>+ Shipping: ₦{f.calc.shipping.toLocaleString()} + Customs: ₦{f.calc.customs.toLocaleString()}</p>
                  <p>+ Agent: ₦{f.calc.agentFee.toLocaleString()} + Lagos-Kano: ₦{f.calc.lagosToKano.toLocaleString()} + Bank: ₦{f.calc.bankCharge.toLocaleString()}</p>
                  <p className="font-bold">= TOTAL: ₦{f.calc.total.toLocaleString()}</p>
                </div>
                <a href={f.factory.link} target="_blank" className="block text-center text-xs bg-black text-white py-2 rounded-lg mt-3 font-bold">View Factory on 1688</a>
              </div>
            ))}
            <div className="border rounded-xl p-4 mt-3 bg-blue-50">
              <p className="font-bold">Real Agents Found By Tavily</p>
              {data.agents.length === 0 && <p className="text-sm">No agents found, try again.</p>}
              {data.agents.map((a: any, i: number) => (
                <div key={i} className="border bg-white rounded-lg p-3 mt-2">
                  <p className="font-bold text-sm">{a.name}</p>
                  <p className="text-xs">📍 {a.location} | 📞 {a.phone}</p>
                  <p className="text-xs text-gray-600">{a.snippet}</p>
                  <p className="text-xs">{a.cheatReports}</p>
                  <p className="text-xs text-orange-700">{a.verifiedNote}</p>
                  <a href={a.whatsapp} target="_blank" className="block text-center text-xs bg-green-600 text-white py-2 rounded-lg mt-2 font-bold">Chat Agent - Ask For Shipping Price</a>
                  <a href={a.sourceUrl} target="_blank" className="block text-center text-xs underline mt-1">View Source</a>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}