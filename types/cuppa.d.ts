/**
 * Types for Cuppa's <cuppa-esim> element and window.CuppaEmbed, loaded from
 * NEXT_PUBLIC_CUPPA_EMBED_JS. Attribute names follow the embed docs.
 */
import type { DetailedHTMLProps, HTMLAttributes } from "react";

export interface CuppaPrice {
  amountMinor: number;
  currency: string;
}

/** detail of cuppa:change */
export interface CuppaChange {
  offerId: string | null;
  destination?: string;
  plan?: { name: string; detail: string };
  price?: CuppaPrice;
  quantity: number;
  line: CuppaPrice;
  total?: CuppaPrice;
  sessionId: string;
}

/** detail of cuppa:checkout (hosted mode) */
export interface CuppaCheckout {
  offerId: string;
  destination: string;
  plan: { name: string; detail: string };
  price: CuppaPrice;
  /** Cuppa's checkout page; null when checkout is a preview (a test key where checkout is live). */
  url: string | null;
  preview?: boolean;
  message?: string | null;
  sessionId: string;
}

export interface CuppaError {
  code: string;
  message: string;
}

export type CuppaEsimElement = HTMLElement & {
  destination: string | null;
  quantity: string | null;
  baseAmount: string | null;
};

type CuppaEsimAttributes = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
  "publishable-key"?: string;
  destination?: string;
  currency?: string;
  mode?: "hosted";
  quantity?: number | string;
  "base-amount"?: number | string;
  "total-target"?: string;
  "input-name"?: string;
  "offer-id"?: string;
  "checkout-target"?: "_blank";
  theme?: "light" | "dark" | "auto";
  track?: "off";
};

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      "cuppa-esim": CuppaEsimAttributes;
    }
  }
}

declare global {
  interface Window {
    CuppaEmbed?: {
      mount(target: string | Element, options: Record<string, unknown>): CuppaEsimElement;
      resolveDestination(value: string): string | null;
    };
  }
  interface DocumentEventMap {
    "cuppa:ready": CustomEvent<{ destination: string | null; sessionId: string }>;
    "cuppa:change": CustomEvent<CuppaChange>;
    "cuppa:checkout": CustomEvent<CuppaCheckout>;
    "cuppa:error": CustomEvent<CuppaError>;
  }
}
