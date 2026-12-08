/**
 * After payment: ask Stripe whether the session is really paid, then create one eSIM
 * per traveller. Retrying with the same orderId + itemId never duplicates, so
 * refreshing the success page is safe.
 */
import "server-only";
import { cuppa, type CuppaFulfilment } from "@/lib/cuppa";
import { stripe } from "@/lib/stripe";

export async function fulfil(stripeSessionId: string) {
  const session = await stripe().checkout.sessions.retrieve(stripeSessionId);
  const { orderId, offerId, quantity, cuppaSessionId } = session.metadata ?? {};
  if (!orderId) throw new Error("This payment isn't a booking from this site");
  if (session.payment_status === "unpaid") throw new Error("Stripe hasn't received this payment yet");

  const fulfilments: CuppaFulfilment[] = [];
  if (offerId) {
    for (let item = 1; item <= Number(quantity); item++) {
      fulfilments.push(
        await cuppa<CuppaFulfilment>("/fulfilments", {
          method: "POST",
          body: {
            orderId,
            itemId: `esim-${item}`,
            offerId,
            delivery: "cuppa_email",
            customerEmail: session.customer_email,
            sessionId: cuppaSessionId,
          },
        })
      );
    }
  }
  return { orderId, totalMinor: session.amount_total ?? 0, fulfilments };
}
