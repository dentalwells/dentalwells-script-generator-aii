export const PLANS = {
  starter: {
    id: "starter",
    name: "Starter",
    price: 20,
    scripts_per_month: 30,
    color: "#0F6E56",
    features: {
      all_procedures: true,
      patient_profiles: true,
      objection_handling: true,
      script_history: true,
      script_export_pdf: false,
      training_mode: false,
    },
  },
  pro: {
    id: "pro",
    name: "Pro",
    price: 30,
    scripts_per_month: 80,
    color: "#0F3460",
    features: {
      all_procedures: true,
      patient_profiles: true,
      objection_handling: true,
      script_history: true,
      script_export_pdf: true,
      training_mode: false,
    },
  },
  unlimited: {
    id: "unlimited",
    name: "Unlimited",
    price: 40,
    scripts_per_month: 200,
    color: "#16213E",
    features: {
      all_procedures: true,
      patient_profiles: true,
      objection_handling: true,
      script_history: true,
      script_export_pdf: true,
      training_mode: true,
    },
  },
  admin: {
    id: "admin",
    name: "Admin",
    price: 0,
    scripts_per_month: 999999,
    color: "#C8A96E",
    features: {
      all_procedures: true,
      patient_profiles: true,
      objection_handling: true,
      script_history: true,
      script_export_pdf: true,
      training_mode: true,
    },
  },
};

export function getPlanLimit(planId) {
  return PLANS[planId]?.scripts_per_month || 0;
}

export function getPlanFeatures(planId) {
  return PLANS[planId]?.features || PLANS.starter.features;
}

// Map Paddle price IDs to plan names
export function getPlanFromPaddlePriceId(priceId) {
  const starterPriceId = process.env.PADDLE_STARTER_PRICE_ID;
  const proPriceId = process.env.PADDLE_PRO_PRICE_ID;
  const unlimitedPriceId = process.env.PADDLE_UNLIMITED_PRICE_ID;

  if (priceId === unlimitedPriceId) return "unlimited";
  if (priceId === proPriceId) return "pro";
  if (priceId === starterPriceId) return "starter";

  // Fallback: try to determine from price amount
  return "starter";
}
