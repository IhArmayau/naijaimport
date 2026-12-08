import { NextResponse } from "next/server";
import { calculateProduct } from "@/lib/calculator";
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "Mini Projector";
  try {
    const result = await calculateProduct(q);
    return NextResponse.json(result);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}