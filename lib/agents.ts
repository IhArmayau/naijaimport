import { tavily } from "@tavily/core";
const client = tavily({ apiKey: process.env.TAVILY_API_KEY });

export async function findRealAgents(product: string) {
  try {
    const search = await client.search(`China to Nigeria shipping agent Kano Lagos 1688 ${product} logistics`, {
      searchDepth: "advanced",
      maxResults: 10,
      includeAnswer: true,
    });
    const agents = search.results.slice(0, 5).map((r: any, i: number) => {
      const content = r.content || "";
      const title = r.title || "";
      const phoneMatch = content.match(/(?:\+?234|0)[789][01]\d{8}/) || content.match(/234\d{10}/);
      const phone = phoneMatch ? phoneMatch[0] : "Contact hidden - Check link";
      const hasScamWord = /scam|fraud|cheat|fake/i.test(content);
      return {
        id: `agent-${i}`,
        name: title.split("-")[0].split("|")[0].trim().substring(0, 40) || `Shipping Agent ${i + 1}`,
        phone,
        whatsapp: phone !== "Contact hidden - Check link" ? `https://wa.me/${phone.replace(/^0/, "234")}` : r.url,
        location: content.match(/(Kano|Lagos|Abuja|Onitsha|Port Harcourt)[^,]{0,20}/i)?.[0] || "Nigeria",
        sourceUrl: r.url,
        snippet: content.substring(0, 200),
        airPerKg: null,
        rating: null,
        peopleUsed: null,
        cheatReports: hasScamWord ? "Scam word found - Verify carefully" : "No scam word found",
        verifiedByTavily: true,
        verifiedNote: "Found by Tavily. NOT verified by Bot owner. Ask for proof before paying.",
      };
    });
    return agents;
  } catch (e: any) {
    console.log("Tavily agents failed", e);
    return [];
  }
}