import { NextResponse } from "next/server";
import { getWish } from "@/lib/wishes";

export async function GET(_: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const wish = await getWish(token);
  if (!wish) return NextResponse.json({ error: "Wish not found or the demo server restarted." }, { status: 404 });
  return NextResponse.json(wish, { headers: { "X-Robots-Tag": "noindex, nofollow" } });
}
