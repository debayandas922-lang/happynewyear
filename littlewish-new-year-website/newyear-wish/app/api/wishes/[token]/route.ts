import { NextResponse } from "next/server";
import { getWish } from "@/lib/wishes";

export async function GET(_: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  try {
    const wish = await getWish(token);
    if (!wish) return NextResponse.json({ error: "Wish not found." }, { status: 404 });
    return NextResponse.json(wish, { headers: { "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "no-store" } });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "This wish could not be loaded. Please refresh." }, { status: 502 });
  }
}
