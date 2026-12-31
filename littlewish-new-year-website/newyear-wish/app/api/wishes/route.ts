import { NextResponse } from "next/server";
import { createToken, isSupabaseConfigured, saveWish } from "@/lib/wishes";

const text = (value: unknown, max: number) => typeof value === "string" ? value.trim().slice(0, max) : "";
const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) return fail("Storage is not configured yet.", 503);
  let body: Record<string, unknown>;
  let files: File[];
  try {
    const data = await request.formData();
    body = JSON.parse(String(data.get("wish")));
    files = data.getAll("photos").filter((item): item is File => typeof item !== "string");
  } catch { return fail("Could not read this wish."); }
  const senderName = text(body?.senderName, 60);
  const recipientName = text(body?.recipientName, 60);
  if (!senderName || !recipientName) return fail("Sender and recipient names are required.");
  const promises = Array.isArray(body.promises) ? body.promises.slice(0, 3).map((item: unknown) => text(item, 160)) : [];
  if (promises.length !== 3 || promises.some((item) => !item)) return fail("Please add all three promises.");
  if (files.length > 12 || files.some((file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 8 * 1024 * 1024)) return fail("Use up to 12 JPG, PNG or WebP photos, 8MB each.");
  const token = createToken();
  try {
    await saveWish({ token, senderName, recipientName, intro: text(body.intro, 500), letter: text(body.letter, 3000), ps: text(body.ps, 500), promises, finalMessage: text(body.finalMessage, 1000), year: Math.trunc(Number(body.year)) || new Date().getFullYear() + 1 }, files);
  } catch (error) {
    console.error(error);
    return fail("Your wish could not be saved. Please try again.", 502);
  }
  return NextResponse.json({ token });
}
