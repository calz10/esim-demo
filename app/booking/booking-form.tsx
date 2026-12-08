"use client";

import { useEffect, useRef, useState } from "react";
import type { CuppaChange } from "@/types/cuppa";
import { BASE_AMOUNT_MINOR, CURRENCY, MAX_TRANSFERS, money } from "@/lib/booking";

export function BookingForm({ publishableKey }: { publishableKey: string }) {
  const esim = useRef<HTMLElement>(null);
  const [where, setWhere] = useState("");
  const [travellers, setTravellers] = useState(1);
  const [email, setEmail] = useState("");
  const [transfers, setTransfers] = useState(1);
  const [choice, setChoice] = useState<CuppaChange | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // The picker reports the plan, its price and the line for all travellers.
  useEffect(() => {
    const el = esim.current;
    if (!el) return;
    const onChange = (event: Event) => {
      const detail = (event as CustomEvent<CuppaChange>).detail;
      setChoice(detail.offerId ? detail : null);
    };
    el.addEventListener("cuppa:change", onChange);
    return () => el.removeEventListener("cuppa:change", onChange);
  }, []);

  const base = BASE_AMOUNT_MINOR * transfers;
  const total = base + (choice?.line.amountMinor ?? 0);

  const pay = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          transfers,
          offerId: choice?.offerId ?? null,
          quantity: choice?.quantity ?? travellers,
          destination: choice?.destination,
          sessionId: choice?.sessionId,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(`${json.error?.code}: ${json.error?.message}`);
      window.location.assign(json.url); // Stripe Checkout
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  };

  if (!publishableKey) {
    return <p className="warn">Set NEXT_PUBLIC_CUPPA_PUBLISHABLE_KEY (a pk_test_ key) to show the picker.</p>;
  }

  return (
    <>
      <div className="panel">
        <div className="row">
          <label>
            Where are you going?
            <input value={where} onChange={(e) => setWhere(e.target.value)} placeholder="Japan, the Philippines, JP…" />
          </label>
          <label>
            Airport transfers
            <select value={transfers} onChange={(e) => setTransfers(Number(e.target.value))}>
              {Array.from({ length: MAX_TRANSFERS }, (_, i) => (
                <option key={i + 1}>{i + 1}</option>
              ))}
            </select>
          </label>
          <label>
            Travellers
            <select value={travellers} onChange={(e) => setTravellers(Number(e.target.value))}>
              {[1, 2, 3, 4].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <label>
            Email for the eSIM
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </label>
        </div>
      </div>

      <div className="panel">
        <div className="line">
          <span>Airport transfer × {transfers}</span>
          <span>{money(base)}</span>
        </div>

        {/* Hidden until a destination is recognised; then shows the partner's plans for it. */}
        <cuppa-esim
          ref={esim}
          publishable-key={publishableKey}
          destination={where}
          currency={CURRENCY}
          quantity={travellers}
          base-amount={base}
          total-target="#booking-total"
        />

        {choice?.plan && (
          <div className="line">
            <span>
              eSIM: {choice.plan.name} × {choice.quantity}
            </span>
            <span>{money(choice.line.amountMinor, choice.line.currency)}</span>
          </div>
        )}
        <div className="total">
          <span>Total</span>
          {/* The picker keeps this text at base + eSIM line (total-target). */}
          <span id="booking-total">{money(total)}</span>
        </div>
        <p className="note">You pay on Stripe in test mode: use card 4242 4242 4242 4242, any future date and any CVC.</p>
        <button onClick={pay} disabled={busy || !email}>
          {busy ? "Opening Stripe…" : "Pay with Stripe"}
        </button>
      </div>

      {error && <p className="warn">{error}</p>}
    </>
  );
}
