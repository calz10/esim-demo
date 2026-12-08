/** The demo booking: an airport transfer, before any eSIM. */
export const BASE_AMOUNT_MINOR = 900;
export const CURRENCY = "USD";

export const money = (amountMinor: number, currency = CURRENCY): string =>
  new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amountMinor / 100);

export const MAX_TRANSFERS = 4;
