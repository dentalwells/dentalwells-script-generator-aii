import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { generateAccessCode } from "@/lib/codes";
import { getPlanFromPaddlePriceId } from "@/lib/plans";
import { Resend } from "resend";

export async function POST(request) {
  try {
    const body = await request.json();
    const eventType = body?.event_type;

    // Handle subscription.created (new purchase) and transaction.completed (renewal)
    const isNewSub = eventType === "subscription.created" || eventType === "subscription.activated";
    const isRenewal = eventType === "transaction.completed";
    const isSubUpdated = eventType === "subscription.updated";

    if (!isNewSub && !isRenewal && !isSubUpdated) {
      return Response.json({ received: true, processed: false, reason: "unhandled_event" });
    }

    const data = body?.data;
    if (!data) return Response.json({ received: true, processed: false, reason: "no_data" });

    // Extract email from customer data
    // For subscription events, customer info may be nested
    let email = null;
    let buyerName = "Customer";

    if (data.customer?.email) {
      email = data.customer.email;
      buyerName = data.customer.name || buyerName;
    } else if (data.customer_id) {
      // For transaction events, we may only have customer_id
      // Store what we have
      email = data.receipt_data?.customer_email || null;
    }

    // Try to get email from custom_data passed through checkout
    if (!email && data.custom_data?.email) {
      email = data.custom_data.email;
    }
    if (!email && data.checkout?.custom_data?.email) {
      email = data.checkout.custom_data.email;
    }

    if (!email) {
      console.error("Paddle webhook: no email found", eventType, JSON.stringify(data).slice(0, 500));
      return Response.json({ received: true, processed: false, reason: "no_email" });
    }

    // Determine plan from price ID
    const priceId = data.items?.[0]?.price?.id || data.items?.[0]?.price_id || "";
    const plan = getPlanFromPaddlePriceId(priceId);
    const emailLower = email.toLowerCase();
    const supabase = getSupabaseAdmin();

    // Check if user already exists (renewal vs new)
    const { data: existingUser } = await supabase
      .from("users")
      .select("*")
      .eq("email", emailLower)
      .single();

    if (existingUser) {
      // RENEWAL or UPGRADE: reset counter, update plan
      await supabase
        .from("users")
        .update({
          scripts_used: 0,
          billing_cycle_start: new Date().toISOString(),
          plan: plan,
        })
        .eq("id", existingUser.id);

      const resend = new Resend(process.env.RESEND_API_KEY);
      await resend.emails.send({
        from: "DentalWells <onboarding@resend.dev>",
        to: emailLower,
        subject: "Your DentalWells subscription has been renewed",
        html: `
          <div style="font-family:'Helvetica Neue',Arial,sans-serif;max-width:520px;margin:0 auto;padding:40px 24px;color:#3D3B36;">
            <div style="text-align:center;margin-bottom:32px;">
              <span style="color:#C8A96E;font-size:12px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;">DentalWells</span>
              <h1 style="font-size:28px;color:#0A2F1F;margin:12px 0 8px;font-weight:400;">Subscription renewed!</h1>
              <p style="color:#8A8579;font-size:15px;margin:0;">Hi ${existingUser.name}, your account has been refreshed.</p>
            </div>
            <div style="background:#F5F0E8;border-radius:16px;padding:28px;text-align:center;margin-bottom:28px;">
              <p style="color:#8A8579;font-size:13px;margin:0 0 8px;text-transform:uppercase;letter-spacing:0.08em;">Your plan</p>
              <div style="font-size:24px;font-weight:700;color:#0A2F1F;">${plan.charAt(0).toUpperCase() + plan.slice(1)}</div>
              <p style="color:#8A8579;font-size:14px;margin:12px 0 0;">Your script counter has been reset. Fresh month ready.</p>
            </div>
            <p style="font-size:14px;color:#3D3B36;text-align:center;">Log in with your existing account — no new code needed.</p>
          </div>`,
      });

      console.log(`Renewal: ${emailLower}, plan: ${plan}`);
      return Response.json({ received: true, processed: true, type: "renewal", plan });
    }

    // NEW PURCHASE: generate access code
    const code = generateAccessCode();

    // Prevent duplicate codes on webhook retry
    const { data: existingCode } = await supabase
      .from("access_codes")
      .select("*")
      .eq("email", emailLower)
      .eq("used", false)
      .limit(1);

    if (existingCode && existingCode.length > 0) {
      return Response.json({ received: true, processed: false, reason: "code_exists" });
    }

    await supabase.from("access_codes").insert({
      code,
      email: emailLower,
      plan,
      used: false,
      created_at: new Date().toISOString(),
    });

    const resend = new Resend(process.env.RESEND_API_KEY);
    await resend.emails.send({
      from: "DentalWells <onboarding@resend.dev>",
      to: emailLower,
      subject: "Your DentalWells access code",
      html: `
        <div style="font-family:'Helvetica Neue',Arial,sans-serif;max-width:520px;margin:0 auto;padding:40px 24px;color:#3D3B36;">
          <div style="text-align:center;margin-bottom:32px;">
            <span style="color:#C8A96E;font-size:12px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;">DentalWells</span>
            <h1 style="font-size:28px;color:#0A2F1F;margin:12px 0 8px;font-weight:400;">Welcome, ${buyerName}!</h1>
            <p style="color:#8A8579;font-size:15px;margin:0;">Your Script Generator access is ready.</p>
          </div>
          <div style="background:#F5F0E8;border-radius:16px;padding:28px;text-align:center;margin-bottom:28px;">
            <p style="color:#8A8579;font-size:13px;margin:0 0 12px;text-transform:uppercase;letter-spacing:0.08em;">Your access code</p>
            <div style="font-size:32px;font-weight:700;color:#0A2F1F;letter-spacing:0.15em;font-family:monospace;">${code}</div>
            <p style="color:#8A8579;font-size:13px;margin:12px 0 0;">Plan: <strong style="color:#0A2F1F;">${plan.charAt(0).toUpperCase() + plan.slice(1)}</strong></p>
          </div>
          <div style="background:#FDFCF9;border:1px solid #E8E4DC;border-radius:12px;padding:20px;margin-bottom:24px;">
            <p style="font-size:14px;color:#3D3B36;margin:0 0 12px;font-weight:600;">How to get started:</p>
            <p style="font-size:14px;color:#3D3B36;margin:0 0 8px;">1. Open the app link</p>
            <p style="font-size:14px;color:#3D3B36;margin:0 0 8px;">2. Click <strong>Sign Up</strong></p>
            <p style="font-size:14px;color:#3D3B36;margin:0 0 8px;">3. Use this email: <strong>${emailLower}</strong></p>
            <p style="font-size:14px;color:#3D3B36;margin:0;">4. Enter the access code above</p>
          </div>
          <p style="font-size:12px;color:#8A8579;text-align:center;">This code is single-use and linked to your email.</p>
        </div>`,
    });

    console.log(`New user: code ${code} to ${emailLower}, plan: ${plan}`);
    return Response.json({ received: true, processed: true, type: "new_user", plan });
  } catch (err) {
    console.error("Paddle webhook error:", err);
    return Response.json({ error: "Webhook failed" }, { status: 500 });
  }
}
