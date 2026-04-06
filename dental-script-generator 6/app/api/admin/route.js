import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { generateAccessCode } from "@/lib/codes";

export async function POST(request) {
  try {
    const authHeader = request.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) return Response.json({ error: "Not authenticated" }, { status: 401 });
    const token = authHeader.replace("Bearer ", "");
    const supabase = getSupabaseAdmin();

    const { data: { user: authUser } } = await supabase.auth.getUser(token);
    if (!authUser || authUser.email.toLowerCase() !== (process.env.ADMIN_EMAIL || "").toLowerCase()) return Response.json({ error: "Access denied" }, { status: 403 });

    const body = await request.json();
    const { action } = body;

    if (action === "list_users") { const { data } = await supabase.from("users").select("*").order("created_at", { ascending: false }); return Response.json({ users: data || [] }); }
    if (action === "list_codes") { const { data } = await supabase.from("access_codes").select("*").order("created_at", { ascending: false }); return Response.json({ codes: data || [] }); }
    if (action === "create_code") { const { email, plan } = body; if (!email || !plan) return Response.json({ error: "Email and plan required" }, { status: 400 }); const code = generateAccessCode(); await supabase.from("access_codes").insert({ code, email: email.toLowerCase(), plan, used: false, created_at: new Date().toISOString() }); return Response.json({ success: true, code }); }
    if (action === "update_plan") { await supabase.from("users").update({ plan: body.newPlan }).eq("id", body.userId); return Response.json({ success: true }); }
    if (action === "reset_usage") { await supabase.from("users").update({ scripts_used: 0, billing_cycle_start: new Date().toISOString() }).eq("id", body.userId); return Response.json({ success: true }); }

    return Response.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) { console.error("Admin error:", err); return Response.json({ error: "Server error" }, { status: 500 }); }
}
