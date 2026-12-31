import { randomBytes } from "crypto";

export type Wish = {
  token: string;
  senderName: string;
  recipientName: string;
  intro: string;
  letter: string;
  ps: string;
  promises: string[];
  finalMessage: string;
  year: number;
  photos: string[];
};

type StoredWish = Wish & { id?: string };
const store = globalThis as typeof globalThis & { __wishStore?: Map<string, StoredWish> };
const wishes = store.__wishStore ??= new Map<string, StoredWish>();
const url = () => process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = () => process.env.SUPABASE_SERVICE_ROLE_KEY;
export function createToken() { return randomBytes(18).toString("base64url"); }
export function isSupabaseConfigured() { return Boolean(url() && key()); }

async function supabase(path: string, init: RequestInit = {}) {
  const response = await fetch(`${url()}${path}`, { ...init, headers: { apikey: key()!, Authorization: `Bearer ${key()}`, "Content-Type": "application/json", ...init.headers } });
  if (!response.ok) throw new Error(`Supabase request failed: ${response.status}`);
  return response;
}

export async function saveWish(wish: Wish) {
  if (!isSupabaseConfigured()) { wishes.set(wish.token, wish); return; }
  const [saved] = await (await supabase("/rest/v1/wishes?select=id", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify({ share_token: wish.token, sender_name: wish.senderName, recipient_name: wish.recipientName, intro: wish.intro, personal_message: wish.letter, ps_message: wish.ps, promise_1: wish.promises[0], promise_2: wish.promises[1], promise_3: wish.promises[2], final_message: wish.finalMessage, celebration_year: wish.year }) })).json();
  wishes.set(wish.token, { ...wish, id: saved.id });
  for (const [index, photo] of wish.photos.entries()) {
    const match = photo.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
    if (!match) continue;
    const extension = match[1].split("/")[1].replace("jpeg", "jpg");
    const path = `${saved.id}/${index}.${extension}`;
    await supabase(`/storage/v1/object/wish-photos/${path}`, { method: "POST", headers: { "Content-Type": match[1], "x-upsert": "true" }, body: Buffer.from(match[2], "base64") });
    await supabase("/rest/v1/wish_photos", { method: "POST", body: JSON.stringify({ wish_id: saved.id, storage_path: path, display_order: index }) });
  }
}

export async function getWish(token: string): Promise<Wish | undefined> {
  if (!isSupabaseConfigured()) return wishes.get(token);
  const rows = await (await supabase(`/rest/v1/wishes?share_token=eq.${encodeURIComponent(token)}&select=*`)).json();
  const row = rows[0];
  if (!row) return undefined;
  const photos = await (await supabase(`/rest/v1/wish_photos?wish_id=eq.${row.id}&select=storage_path&order=display_order`)).json();
  const signed = photos.length ? await (await supabase("/storage/v1/object/sign/wish-photos", { method: "POST", body: JSON.stringify({ paths: photos.map((photo: { storage_path: string }) => photo.storage_path), expiresIn: 31536000 }) })).json() : { signedURLs: [] };
  return { token: row.share_token, senderName: row.sender_name, recipientName: row.recipient_name, intro: row.intro, letter: row.personal_message, ps: row.ps_message, promises: [row.promise_1, row.promise_2, row.promise_3], finalMessage: row.final_message, year: row.celebration_year, photos: (signed.signedURLs ?? []).map((photo: { signedURL: string }) => `${url()}/storage/v1${photo.signedURL}`) };
}
