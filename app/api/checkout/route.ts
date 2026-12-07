/**
 * The partner's checkout, server side — what docs/embedded-checkout calls
 * "price the line, charge, then create the fulfilment".
 *
 * 1. Price the eSIM from Cuppa (GET /offers/{id}), never from the browser.
 * 2. Charge base + eSIM line. This demo FAKES the card payment: in a real site
 *    this is your payment provider (Stripe, Adyen, ...).
 * 3. Only after payment: one fulfilment per traveller (POST /fulfilments).
 */
import { NextResponse } from "next/server";
import { cuppa, CuppaApiError, type CuppaFulfilment, type CuppaOffer } from "@/lib/cuppa";
import { BASE_AMOUNT_MINOR, CURRENCY } from "@/lib/booking";

type Body = {
  offerId?: unknown;
  quantity?: unknown;
  sessionId?: unknown;
  email?: unknown;
  destination?: unknown;
};

const fail = (status: number, code: string, message: string) =>
  NextResponse.json({ error: { code, message } }, { status });

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Body;
  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail(422, "invalid_email", "Enter a valid email address");
  const orderId = `DEMO-${Date.now().toString(36).toUpperCase()}`;

  // No eSIM ticked: the booking is just the base amount.
  if (typeof body.offerId !== "string" || !body.offerId) {
    return NextResponse.json({ orderId, totalMinor: BASE_AMOUNT_MINOR, currency: CURRENCY, esim: null });
  }
  const quantity = Number(body.quantity ?? 1);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 9) return fail(422, "invalid_quantity", "Travellers must be 1 to 9");

  try {
    // 1. Price from Cuppa.
    const offer = await cuppa<CuppaOffer>(`/offers/${encodeURIComponent(body.offerId)}`);
    if (offer.currency !== CURRENCY) return fail(422, "currency", `This plan is priced in ${offer.currency}, not ${CURRENCY}`);
    if (typeof body.destination === "string" && body.destination && offer.destination !== body.destination) {
      return fail(422, "destination", `This plan is for ${offer.destination}, not ${body.destination}`);
    }
    const unitMinor = offer.included ? 0 : offer.retailAmountMinor;
    const lineMinor = unitMinor * quantity;
    const totalMinor = BASE_AMOUNT_MINOR + lineMinor;

    // 2. Charge totalMinor with your payment provider. Faked here.
    const payment = { id: `demo_pay_${crypto.randomUUID().slice(0, 8)}`, amountMinor: totalMinor, currency: CURRENCY };

    // 3. After payment: one eSIM per traveller. Retrying with the same orderId + itemId never duplicates.
    const fulfilments: CuppaFulfilment[] = [];
    for (let item = 1; item <= quantity; item++) {
      fulfilments.push(
        await cuppa<CuppaFulfilment>("/fulfilments", {
          method: "POST",
          body: {
            orderId,
            itemId: `esim-${item}`,
            offerId: offer.offerId,
            delivery: "cuppa_email",
            customerEmail: email,
            sessionId: typeof body.sessionId === "string" && body.sessionId ? body.sessionId : undefined,
          },
        })
      );
    }

    return NextResponse.json({
      orderId,
      currency: CURRENCY,
      totalMinor,
      payment,
      esim: {
        plan: offer.name,
        destination: offer.destination,
        quantity,
        unitMinor,
        lineMinor,
        cuppaCostMinor: offer.wholesaleAmountMinor === null ? null : offer.wholesaleAmountMinor * quantity,
        fulfilments: fulfilments.map((f) => ({ id: f.fulfilmentId, status: f.status, item: f.itemId, billing: f.billing?.status })),
      },
    });
  } catch (error) {
    if (error instanceof CuppaApiError) return fail(error.status >= 400 ? error.status : 502, error.code, error.message);
    return fail(500, "server_error", "Something went wrong");
  }
}
