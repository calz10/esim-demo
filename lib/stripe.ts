/** The partner's own payment provider. Server only; this demo accepts TEST keys only. */
import "server-only";
import Stripe from "stripe";
import { CuppaApiError, secretKey } from "@/lib/cuppa";

export function stripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY?.trim() ?? "";
  if (!/^(sk|rk)_test_/.test(key)) {
    throw new CuppaApiError(500, "stripe_not_configured", "Set STRIPE_SECRET_KEY to a Stripe test key (sk_test_) and restart");
  }
  // A test card must never buy a real eSIM, whatever DEMO_ALLOW_LIVE_KEY says.
  if (secretKey().startsWith("sk_live_")) {
    throw new CuppaApiError(500, "live_key_refused", "Stripe is in test mode, so CUPPA_SECRET_KEY must be a test key (sk_test_)");
  }
  return new Stripe(key);
}
