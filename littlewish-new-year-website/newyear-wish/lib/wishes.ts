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

const BUCKET = "wish-photos";
const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export function createToken() { return randomBytes(18).toString("base64url"); }
export function isSupabaseConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

const base = () => new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!.trim()).origin;

export async function supabase(path: string, init: RequestInit = {}) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!.trim();
  const headers = new Headers(init.headers);
  headers.set("apikey", key);
  if (key.startsWith("sb_secret_")) headers.delete("Authorization");
  else headers.set("Authorization", `Bearer ${key}`);
  const response = await fetch(base() + path, { ...init, cache: "no-store", headers });
  if (!response.ok) throw new Error(`Supabase ${init.method ?? "GET"} ${path.split("?")[0]} failed: ${response.status} ${await response.text()}`);
  return response;
}

const json = (body: unknown, headers: Record<string, string> = {}): RequestInit => ({
  method: "POST",
  headers: { "Content-Type": "application/json", ...headers },
  body: JSON.stringify(body),
});

export async function saveWish(wish: Omit<Wish, "photos">, files: File[]) {
  const paths = files.map((file, index) => `${wish.token}/${index}.${EXT[file.type]}`);
  let id = "";
  try {
    for (const [index, file] of files.entries()) {
      await supabase(`/storage/v1/object/${BUCKET}/${paths[index]}`, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: await file.arrayBuffer(),
      });
    }
    const [row] = await (await supabase("/rest/v1/wishes", json({
      share_token: wish.token,
      sender_name: wish.senderName,
      recipient_name: wish.recipientName,
      intro: wish.intro,
      personal_message: wish.letter,
      ps_message: wish.ps,
      promise_1: wish.promises[0],
      promise_2: wish.promises[1],
      promise_3: wish.promises[2],
      final_message: wish.finalMessage,
      celebration_year: wish.year,
    }, { Prefer: "return=representation" }))).json();
    id = row.id;
    if (paths.length) await supabase("/rest/v1/wish_photos", json(paths.map((path, index) => ({ wish_id: id, storage_path: path, display_order: index }))));
  } catch (error) {
    if (id) await supabase(`/rest/v1/wishes?id=eq.${id}`, { method: "DELETE" }).catch(console.error);
    if (paths.length) await supabase(`/storage/v1/object/${BUCKET}`, { ...json({ prefixes: paths }), method: "DELETE" }).catch(console.error);
    throw error;
  }
}

export async function getWish(token: string): Promise<Wish | null> {
  if (!/^[A-Za-z0-9_-]{24}$/.test(token)) return null;
  const [row] = await (await supabase(`/rest/v1/wishes?share_token=eq.${token}&select=*,wish_photos(storage_path,display_order)`)).json();
  if (!row) return null;
  const photos = await Promise.all(
    [...row.wish_photos].sort((a, b) => a.display_order - b.display_order).map(async (photo) => {
      const { signedURL } = await (await supabase(`/storage/v1/object/sign/${BUCKET}/${photo.storage_path}`, json({ expiresIn: 86400 }))).json();
      return `${base()}/storage/v1${signedURL}`;
    }),
  );
  return {
    token,
    senderName: row.sender_name,
    recipientName: row.recipient_name,
    intro: row.intro,
    letter: row.personal_message,
    ps: row.ps_message,
    promises: [row.promise_1, row.promise_2, row.promise_3],
    finalMessage: row.final_message,
    year: row.celebration_year,
    photos,
  };
}
