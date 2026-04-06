import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { getPlanFeatures } from "@/lib/plans";

export async function POST(request) {
  try {
    const { email, password } = await request.json();
    if (!email || !password) return Response.json({ error: "Email and password required" }, { status: 400 });

    const supabase = getSupabaseAdmin();
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({ email, password });
    if (authError) return Response.json({ error: "Invalid email or password" }, { status: 401 });

    const { data: profile } = await supabase.from("users").select("*").eq("id", authData.user.id).single();
    if (!profile) return Response.json({ error: "Profile not found" }, { status: 404 });

    // Reset cycle if needed
    const days = (new Date() - new Date(profile.billing_cycle_start)) / (1000 * 60 * 60 * 24);
    if (days >= 30) {
      await supabase.from("users").update({ scripts_used: 0, billing_cycle_start: new Date().toISOString() }).eq("id", profile.id);
      profile.scripts_used = 0;
    }

    return Response.json({
      success: true,
      user: { id: profile.id, email: profile.email, name: profile.name, plan: profile.plan, scripts_used: profile.scripts_used, billing_cycle_start: profile.billing_cycle_start },
      features: getPlanFeatures(profile.plan),
      token: authData.session.access_token,
    });
  } catch (err) {
    console.error("Login error:", err);
    return Response.json({ error: "Server error" }, { status: 500 });
  }
}
