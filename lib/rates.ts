export async function getRealRate() {
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD");
    const data = await res.json();
    const usdToNgn = data.rates.NGN || 1550;
    const res2 = await fetch("https://api.frankfurter.app/latest?from=CNY&to=USD");
    const data2 = await res2.json();
    const cnyToUsd = data2.rates.USD || 0.14;
    const cnyToNgn = Math.round(cnyToUsd * usdToNgn * 1.07);
    return { cnyToNgn, usdToNgn, source: "Live API" };
  } catch {
    return { cnyToNgn: 215, usdToNgn: 1550, source: "Fallback" };
  }
}
export function calcTotalWithAgent(yuan: number, weightKg: number, cnyToNgn: number, agent: any) {
  const factory = Math.round(yuan * cnyToNgn);
  const shipping = Math.round(weightKg * 12000);
  const customs = Math.round(factory * 0.12);
  const agentFee = Math.max(1500, Math.round(factory * 0.05));
  const lagosToKano = Math.round(weightKg * 800);
  const bankCharge = Math.round(factory * 0.02);
  const total = factory + shipping + customs + agentFee + lagosToKano + bankCharge;
  return { factory, shipping, customs, agentFee, lagosToKano, bankCharge, total };
}