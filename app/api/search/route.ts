import { NextResponse } from "next/server";
import { calculateProduct } from "@/lib/calculator";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "Mini Projector";
  try {
    // 1. Get existing data - factories, prices, agents (from your calculator)
    const result: any = await calculateProduct(q);

    // 2. NEW: Get REAL images from Tavily for this product
    let realImages: string[] = [];
    try {
      const tavilyRes = await fetch("https://api.tavily.com/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.TAVILY_API_KEY}`,
        },
        body: JSON.stringify({
          query: `1688 ${q} product`,
          search_depth: "advanced",
          max_results: 5,
          include_images: true,
          include_image_descriptions: true,
        }),
      });
      const tavilyData = await tavilyRes.json();
      // Tavily returns images like [{url: "...", description: "..."}]
      if (Array.isArray(tavilyData.images)) {
        realImages = tavilyData.images
          .map((img: any) => img.url)
          .filter((url: string) => url && url.startsWith("http"))
          .slice(0, 10);
      }
    } catch (imgErr) {
      console.log("Tavily image fetch failed, will use screenshot fallback", imgErr);
    }

    // 3. Attach real image to each factory
    if (result.factories && Array.isArray(result.factories)) {
      result.factories = result.factories.map((f: any, i: number) => {
        // Priority: 1. Tavily real image, 2. Screenshot fallback (handled in frontend), 3. null
        const realImage = realImages[i] || realImages[0] || null;
        return {
          ...f,
          realImage,
        };
      });
    }

    // 4. Also send all images to frontend for gallery
    result.realImages = realImages;
    result.imageSource = realImages.length > 0 ? "Tavily Real Images" : "1688 Screenshot Fallback";

    return NextResponse.json(result);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
