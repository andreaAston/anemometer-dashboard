import { handleSupabaseWarmup } from "@/lib/supabase-warmup.mjs";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export function GET(request: Request): Promise<Response> {
  return handleSupabaseWarmup(request);
}
