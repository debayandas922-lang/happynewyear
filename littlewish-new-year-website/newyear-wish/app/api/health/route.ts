import { NextResponse } from "next/server";
import { isSupabaseConfigured, supabase } from "@/lib/wishes";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isSupabaseConfigured()) return NextResponse.json({ ok: false, configured: false }, { status: 503 });
  if (!new URL(request.url).searchParams.has("deep")) return NextResponse.json({ ok: true, configured: true });
  const check = (path: string) => supabase(path).then(() => true, (error) => (console.error(error), false));
  const [wishes, photos, bucket] = await Promise.all([
    check("/rest/v1/wishes?select=id,share_token,sender_name,recipient_name,intro,personal_message,ps_message,promise_1,promise_2,promise_3,final_message,celebration_year&limit=1"),
    check("/rest/v1/wish_photos?select=wish_id,storage_path,display_order&limit=1"),
    check("/storage/v1/bucket/wish-photos"),
  ]);
  const ok = wishes && photos && bucket;
  return NextResponse.json({ ok, configured: true, wishes, photos, bucket }, { status: ok ? 200 : 503 });
}
