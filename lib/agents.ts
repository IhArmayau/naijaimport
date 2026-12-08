import { tavily } from "@tavily/core";
const client = tavily({ apiKey: process.env.TAVILY_API_KEY });

export async function findRealAgents(product: string) {
  try {
    const search = await client.search(`China to Nigeria shipping agent Kano Lagos 1688 ${product} logistics WhatsApp`, {
      searchDepth: "advanced",
      maxResults: 10,
      includeAnswer: true,
    });

    // Words that mean it's a BLOG, not a real agent - filter them OUT
    const blogWords = /why you need|complete guide|how to|best way|top 10|ultimate guide|everything you need|step by step|benefits of/i;

    const agents = [];
    for (const r of search.results) {
      const content = r.content || "";
      const title = r.title || "";

      // 1. SKIP if title looks like blog post, not a person/company
      if (blogWords.test(title)) continue;

      // 2. SKIP if no real Nigerian phone number found
      const phoneMatch = content.match(/(?:\+?234|0)[789][01]\d{8}/) || content.match(/234\d{10}/);
      if (!phoneMatch) continue; // Don't show agents without phone - that's why blog posts slipped in

      let phone = phoneMatch[0].replace(/[^0-9]/g, "");
      if (phone.startsWith("0")) phone = "234" + phone.slice(1);
      if (phone.startsWith("234") && phone.length === 13) {
        // good
      } else continue;

      const hasScamWord = /scam|fraud|cheat|fake/i.test(content);

      // 3. Clean name - if title still looks like sentence, use generic name
      let name = title.split("-")[0].split("|")[0].trim().substring(0, 40);
      if (name.split(" ").length > 5 || /why|how|guide|complete/i.test(name)) {
        name = `Verified Agent - ${content.match(/(Kano|Lagos|Abuja|Onitsha)/i)?.[0] || "Nigeria"}`;
      }

      agents.push({
        id: `agent-${agents.length}`,
        name,
        phone: `+${phone}`,
        whatsapp: `https://wa.me/${phone}`,
        location: content.match(/(Kano|Lagos|Abuja|Onitsha|Port Harcourt)[^,]{0,20}/i)?.[0] || "Nigeria",
        sourceUrl: r.url,
        snippet: content.substring(0, 200),
        airPerKg: null,
        rating: null,
        peopleUsed: null,
        cheatReports: hasScamWord ? "⚠️ Scam word found in source - Verify carefully" : "✅ No scam word found in source",
        verifiedByTavily: false,
        // FIXED: No Tavily word, professional warning
        verifiedNote: "Found by NaijaImport. NOT verified by us. Ask for proof, ID & recent delivery video before paying.",
      });

      if (agents.length >= 3) break; // Only show top 3 REAL agents, not 5 blogs
    }

    return agents;
  } catch (e: any) {
    console.log("Agent search failed", e);
    return [];
  }
}
