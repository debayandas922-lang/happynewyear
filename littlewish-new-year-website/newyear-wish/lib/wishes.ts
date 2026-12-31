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

const store = globalThis as typeof globalThis & { __wishStore?: Map<string, Wish> };
const wishes = store.__wishStore ??= new Map<string, Wish>();

export function createToken() { return randomBytes(18).toString("base64url"); }
export function saveWish(wish: Wish) { wishes.set(wish.token, wish); }
export function getWish(token: string) { return wishes.get(token); }
export function isSupabaseConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}
