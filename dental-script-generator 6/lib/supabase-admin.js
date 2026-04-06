import { createClient } from "@supabase/supabase-js";
let adminClient = null;
export function getSupabaseAdmin() {
  if (adminClient) return adminClient;
  adminClient = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
  return adminClient;
}
