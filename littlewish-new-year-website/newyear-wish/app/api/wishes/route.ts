import { NextResponse } from "next/server";
import { createToken, isSupabaseConfigured, saveWish, type Wish } from "@/lib/wishes";

const text = (value: unknown, max: number) => typeof value === "string" ? value.trim().slice(0, max) : "";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const senderName = text(body.senderName, 60);
    const recipientName = text(body.recipientName, 60);
    if (!senderName || !recipientName) return NextResponse.json({ error: "Sender and recipient names are required." }, { status: 400 });
    const promises = Array.isArray(body.promises) ? body.promises.slice(0, 3).map((item: unknown) => text(item, 160)) : [];
    if (promises.length !== 3 || promises.some((item: string) => !item)) return NextResponse.json({ error: "Please add all three promises." }, { status: 400 });
    const token = createToken();
    const wish: Wish = { token, senderName, recipientName, intro: text(body.intro, 500), letter: text(body.letter, 3000), ps: text(body.ps, 500), promises, finalMessage: text(body.finalMessage, 1000), year: Number(body.year) || new Date().getFullYear() + 1, photos: Array.isArray(body.photos) ? body.photos.slice(0, 12).filter((photo: unknown) => typeof photo === "string") : [] };
    await saveWish(wish);
    return NextResponse.json({ token, demo: !isSupabaseConfigured(), message: isSupabaseConfigured() ? "Wish created." : "Demo wish created in memory. Configure Supabase for permanent links." });
  } catch { return NextResponse.json({ error: "Could not create this wish." }, { status: 400 }); }
}
