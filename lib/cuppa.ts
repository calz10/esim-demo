/**
 * Server-side calls to the Cuppa Partner API with the SECRET key.
 * Never import this from a client component.
 */
import "server-only";

type Envelope<T> = { success: boolean; errorCode: string | null; errorMsg: string | null; obj: T | null };

export class CuppaApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string
  ) {
    super(message);
  }
}

export interface CuppaOffer {
  offerId: string;
  /** A country code, or the region's code for a regional plan. */
  destination: string;
  /** Every country the plan works in (one for a country plan). */
  countries?: string[];
  name: string;
  currency: string;
  retailAmountMinor: number;
  wholesaleAmountMinor: number | null;
  included: boolean;
}

export interface CuppaFulfilment {
  fulfilmentId: string;
  status: string;
  orderId: string;
  itemId: string;
  billing?: { status: string; amountMinor: number; currency: string };
}

const apiBase = () => (process.env.CUPPA_API_URL ?? "https://api.cuppa.so/v1").replace(/\/$/, "");

export const secretKey = (): string => {
  const key = process.env.CUPPA_SECRET_KEY?.trim() ?? "";
  if (!key) throw new CuppaApiError(500, "not_configured", "Set CUPPA_SECRET_KEY (a sk_test_ key) in .env.local or Vercel");
  if (key.startsWith("sk_live_") && process.env.DEMO_ALLOW_LIVE_KEY !== "true") {
    // This demo fakes the partner's card payment. With a live key it would buy
    // real eSIMs and draw real credit without anyone paying.
    throw new CuppaApiError(500, "live_key_refused", "This demo only runs with a test secret key (sk_test_)");
  }
  return key;
};

export async function cuppa<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(`${apiBase()}${path}`, {
    method: init.method ?? "GET",
    headers: {
      Authorization: `Bearer ${secretKey()}`,
      ...(init.body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: "no-store",
  });
  const text = await res.text();
  let json: Envelope<T> | null = null;
  try {
    json = JSON.parse(text) as Envelope<T>;
  } catch {
    throw new CuppaApiError(502, "bad_response", `Cuppa answered HTTP ${res.status} without JSON: check CUPPA_API_URL`);
  }
  if (!json.success || json.obj === null) {
    throw new CuppaApiError(res.status, json.errorCode ?? "error", json.errorMsg ?? `HTTP ${res.status}`);
  }
  return json.obj;
}
