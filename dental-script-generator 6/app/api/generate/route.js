import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { getPlanLimit, getPlanFeatures } from "@/lib/plans";

export async function POST(request) {
  try {
    const authHeader = request.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) return Response.json({ error: "Not authenticated" }, { status: 401 });
    const token = authHeader.replace("Bearer ", "");
    const supabase = getSupabaseAdmin();

    const { data: { user: authUser }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !authUser) return Response.json({ error: "Invalid session" }, { status: 401 });

    const { data: profile } = await supabase.from("users").select("*").eq("id", authUser.id).single();
    if (!profile) return Response.json({ error: "Profile not found" }, { status: 404 });

    // Reset cycle
    const days = (new Date() - new Date(profile.billing_cycle_start)) / (1000 * 60 * 60 * 24);
    if (days >= 30) {
      await supabase.from("users").update({ scripts_used: 0, billing_cycle_start: new Date().toISOString() }).eq("id", profile.id);
      profile.scripts_used = 0;
    }

    // Check limit
    const limit = getPlanLimit(profile.plan);
    if (profile.scripts_used >= limit) {
      return Response.json({ error: "limit_reached", message: `You've used all ${limit} scripts this month.`, scripts_used: profile.scripts_used, scripts_limit: limit }, { status: 403 });
    }

    const { procedure, patientProfile, objections, extraContext, trainingMode } = await request.json();
    if (!procedure || !patientProfile || !objections?.length) return Response.json({ error: "Missing required fields" }, { status: 400 });

    // Check training mode access
    const features = getPlanFeatures(profile.plan);
    if (trainingMode && !features.training_mode) {
      return Response.json({ error: "Training mode is only available on the Unlimited plan." }, { status: 403 });
    }

    let prompt = `You are an expert consultant in consultative sales for premium dental clinics. Generate a COMPLETE and UNIQUE consultation script for the following situation:

PROCEDURE: ${procedure}
PATIENT PROFILE: ${patientProfile}
LIKELY OBJECTIONS: ${objections.join(", ")}
${extraContext ? `ADDITIONAL CONTEXT: ${extraContext}` : ""}

Respond EXCLUSIVELY in valid JSON, no markdown, no backticks, no text before or after. Use this exact format:

{
  "opening": "Opening script to welcome the patient and build rapport (3-5 natural, empathetic sentences)",
  "discovery": "Strategic questions to understand the patient's real motivation and life situation (4-6 questions with brief explanations of why to ask them)",
  "presentation": "How to present the procedure connecting with what the patient said, focusing on emotional benefits and transformation (5-8 sentences)",
  "objections": "Specific responses to each listed objection, with natural and empathetic reframing techniques (detailed response for each objection)",
  "closing": "Closing technique adapted to the profile, with exact phrases to use and clear next steps (3-5 sentences)",
  "pro_tip": "One advanced tip about body language, tone of voice, or sales psychology specific to this profile"
}`;

    // Training mode: add training analysis
    if (trainingMode) {
      prompt += `

ADDITIONAL TRAINING OUTPUT: Since this is in Training Mode, also include these additional fields in the JSON:
  "training_why": "Explain WHY each section was written the way it was — the psychology and strategy behind each choice (3-5 sentences per section)",
  "training_mistakes": "List 3-5 common mistakes dentists make when handling this specific patient profile and procedure combination",
  "training_roleplay": "Write a realistic simulated dialogue (10-15 exchanges) showing how this consultation might flow between dentist and patient, including the patient pushing back and the dentist handling it"`;
    }

    prompt += `

IMPORTANT: Be SPECIFIC to dentistry. Use everyday dental office language. The tone should be consultative and empathetic, NEVER aggressive or manipulative. Each script must be UNIQUE.`;

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: trainingMode ? 8192 : 4096, messages: [{ role: "user", content: prompt }] }),
    });

    if (!response.ok) return Response.json({ error: "Failed to generate script" }, { status: 500 });
    const aiData = await response.json();
    if (!aiData.content?.length) return Response.json({ error: "Empty response" }, { status: 500 });

    const text = aiData.content.map(i => i.type === "text" ? i.text : "").filter(Boolean).join("\n");
    const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());

    // Increment usage
    const newCount = profile.scripts_used + 1;
    await supabase.from("users").update({ scripts_used: newCount }).eq("id", profile.id);

    return Response.json({ ...parsed, _usage: { scripts_used: newCount, scripts_limit: limit, plan: profile.plan }, _features: features });
  } catch (err) {
    console.error("Generate error:", err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
