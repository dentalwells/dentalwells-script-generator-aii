import { getSupabaseAdmin } from "@/lib/supabase-admin";

export async function POST(request) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim();
    const password = String(body.password || "").trim();
    const name = String(body.name || "").replace(/[^\x20-\x7E]/g, "").trim();
    const accessCode = String(body.accessCode || "").replace(/[^\x20-\x7E]/g, "").trim();

    if (!email || !password || !name) {
      return Response.json({ error: "All fields are required" }, { status: 400 });
    }

    if (password.length < 6) {
      return Response.json({ error: "Password must be at least 6 characters" }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();
    const emailLower = email.toLowerCase();
    const isAdmin = emailLower === (process.env.ADMIN_EMAIL || "").toLowerCase();

    if (!isAdmin) {
      if (!accessCode) {
        return Response.json({ error: "Access code is required" }, { status: 400 });
      }

      const { data: codeData, error: codeError } = await supabase
        .from("access_codes")
        .select("*")
        .eq("code", accessCode.toUpperCase())
        .eq("used", false)
        .single();

      if (codeError || !codeData) {
        return Response.json({ error: "Invalid or expired access code" }, { status: 400 });
      }

      if (codeData.email !== emailLower) {
        return Response.json({ error: "This code is linked to a different email. Use the same email you purchased with." }, { status: 400 });
      }
    }

    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: emailLower,
      password: password,
      email_confirm: true,
    });

    if (authError) {
      if (authError.message.includes("already")) {
        return Response.json({ error: "Email already registered" }, { status: 400 });
      }
      return Response.json({ error: authError.message }, { status: 400 });
    }

    let plan = "admin";
    if (!isAdmin) {
      const { data: cd } = await supabase
        .from("access_codes")
        .select("plan")
        .eq("code", accessCode.toUpperCase())
        .single();
      plan = cd?.plan || "starter";
    }

    const { error: profileError } = await supabase.from("users").insert({
      id: authData.user.id,
      email: emailLower,
      name: name,
      plan: plan,
      scripts_used: 0,
      billing_cycle_start: new Date().toISOString(),
    });

    if (profileError) {
      return Response.json({ error: "Failed to create profile: " + profileError.message }, { status: 500 });
    }

    if (!isAdmin) {
      await supabase
        .from("access_codes")
        .update({ used: true, used_at: new Date().toISOString(), used_by: authData.user.id })
        .eq("code", accessCode.toUpperCase());
    }

    return Response.json({ success: true, plan: plan });
  } catch (err) {
    return Response.json({ error: "Server error: " + err.message }, { status: 500 });
  }
}
