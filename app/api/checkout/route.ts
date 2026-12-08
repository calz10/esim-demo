/**
 * The partner's checkout, server side — what docs/embedded-checkout calls
 * "price the line, charge, then create the fulfilment".
 *
 * 1. Price the eSIM from Cuppa (GET /offers/{id}), never from the browser.
 * 2. Charge product + eSIM line on Stripe Checkout (test mode).
 * 3. Only after payment: one fulfilment per traveller (see lib/fulfil.ts).
 */
import { NextResponse } from "next/server";
import { cuppa, CuppaApiError, type CuppaOffer } from "@/lib/cuppa";
import { stripe } from "@/lib/stripe";
import { BASE_AMOUNT_MINOR, CURRENCY, MAX_TRANSFERS } from "@/lib/booking";

type Body = {
  transfers?: unknown;
  offerId?: unknown;
  quantity?: unknown;
  sessionId?: unknown;
  email?: unknown;
  destination?: unknown;
};

const fail = (status: number, code: string, message: string) =>
  NextResponse.json({ error: { code, message } }, { status });

const line = (name: string, unitMinor: number, quantity: number) => ({
  price_data: { currency: CURRENCY.toLowerCase(), unit_amount: unitMinor, product_data: { name } },
  quantity,
});

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Body;
  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail(422, "invalid_email", "Enter a valid email address");
  const transfers = Number(body.transfers ?? 1);
  if (!Number.isInteger(transfers) || transfers < 1 || transfers > MAX_TRANSFERS) {
    return fail(422, "invalid_transfers", `Transfers must be 1 to ${MAX_TRANSFERS}`);
  }

  try {
    const items = [line("Airport transfer", BASE_AMOUNT_MINOR, transfers)];
    const metadata: Record<string, string> = { orderId: `DEMO-${crypto.randomUUID().slice(0, 12).toUpperCase()}` };

    if (typeof body.offerId === "string" && body.offerId) {
      const quantity = Number(body.quantity ?? 1);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 9) return fail(422, "invalid_quantity", "Travellers must be 1 to 9");

      const offer = await cuppa<CuppaOffer>(`/offers/${encodeURIComponent(body.offerId)}`);
      if (offer.currency !== CURRENCY) return fail(422, "currency", `This plan is priced in ${offer.currency}, not ${CURRENCY}`);
      // The trip's country must be one the plan works in. A regional plan (destination ASIA)
      // lists the countries it covers, so an Asia plan picked for Japan passes.
      if (typeof body.destination === "string" && body.destination) {
        const wanted = body.destination.toUpperCase();
        const covers = offer.destination === wanted || (offer.countries ?? []).includes(wanted);
        if (!covers) return fail(422, "destination", `This plan is for ${offer.destination}, not ${wanted}`);
      }
      items.push(line(`eSIM: ${offer.name}`, offer.included ? 0 : offer.retailAmountMinor, quantity));
      metadata.offerId = offer.offerId;
      metadata.quantity = String(quantity);
      if (typeof body.sessionId === "string" && body.sessionId) metadata.cuppaSessionId = body.sessionId;
    }

    const origin = new URL(request.url).origin;
    const session = await stripe().checkout.sessions.create({
      mode: "payment",
      customer_email: email,
      line_items: items,
      metadata,
      success_url: `${origin}/booking/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/booking`,
    });
    return NextResponse.json({ url: session.url });
  } catch (error) {
    if (error instanceof CuppaApiError) return fail(error.status >= 400 ? error.status : 502, error.code, error.message);
    console.error(error);
    return fail(500, "server_error", error instanceof Error ? error.message : "Something went wrong");
  }
}
