"use client";

import { useEffect, useRef, useState } from "react";
import type { CuppaChange } from "@/types/cuppa";
import { BASE_AMOUNT_MINOR, CURRENCY, money } from "@/lib/booking";

type Result = {
  orderId: string;
  totalMinor: number;
  currency: string;
  esim: null | {
    plan: string;
    destination: string;
    quantity: number;
    unitMinor: number;
    lineMinor: number;
    cuppaCostMinor: number | null;
    fulfilments: Array<{ id: string; status: string; item: string; billing?: string }>;
  };
};

export function BookingForm({ publishableKey }: { publishableKey: string }) {
  const esim = useRef<HTMLElement>(null);
  const [where, setWhere] = useState("");
  const [travellers, setTravellers] = useState(1);
  const [email, setEmail] = useState("");
  const [choice, setChoice] = useState<CuppaChange | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);

  // The picker reports the plan, its price and the line for all travellers.
  useEffect(() => {
    const el = esim.current;
    if (!el) return;
    const onChange = (event: Event) => {
      const detail = (event as CustomEvent<CuppaChange>).detail;
      setChoice(detail.offerId ? detail : null);
      setResult(null);
    };
    el.addEventListener("cuppa:change", onChange);
    return () => el.removeEventListener("cuppa:change", onChange);
  }, []);

  const pay = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          offerId: choice?.offerId ?? null,
          quantity: choice?.quantity ?? travellers,
          destination: choice?.destination,
          sessionId: choice?.sessionId,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(`${json.error?.code}: ${json.error?.message}`);
      setResult(json as Result);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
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
          <span>Airport transfer</span>
          <span>{money(BASE_AMOUNT_MINOR)}</span>
        </div>

        {/* Hidden until a destination is recognised; then shows the partner's plans for it. */}
        <cuppa-esim
          ref={esim}
          publishable-key={publishableKey}
          destination={where}
          currency={CURRENCY}
          quantity={travellers}
          base-amount={BASE_AMOUNT_MINOR}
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
          <span id="booking-total">{money(BASE_AMOUNT_MINOR)}</span>
        </div>
        <p className="note">Payment is faked in this demo. Your server would charge the total with your own provider.</p>
        <button onClick={pay} disabled={busy || !email}>
          {busy ? "Paying…" : "Pay"}
        </button>
      </div>

      {error && <p className="warn">{error}</p>}
      {result && (
        <div className="panel">
          <h2 style={{ marginTop: 0 }}>Booking {result.orderId}</h2>
          <div className="line">
            <span>Charged (by the partner)</span>
            <b>{money(result.totalMinor, result.currency)}</b>
          </div>
          {result.esim ? (
            <>
              <div className="line">
                <span>
                  eSIM line: {result.esim.quantity} × {money(result.esim.unitMinor)} (priced on the server)
                </span>
                <span>{money(result.esim.lineMinor)}</span>
              </div>
              {result.esim.cuppaCostMinor !== null && (
                <div className="line note">
                  <span>Cuppa&apos;s price to the partner (drawn from prepaid credit in live mode)</span>
                  <span>{money(result.esim.cuppaCostMinor)}</span>
                </div>
              )}
              <table>
                <tbody>
                  {result.esim.fulfilments.map((f) => (
                    <tr key={f.id}>
                      <td>{f.item}</td>
                      <td>
                        <code>{f.id}</code>
                      </td>
                      <td>
                        {f.status} · billing {f.billing ?? "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="note">With a test key nothing is bought: status shows as delivered and billing as not_charged.</p>
            </>
          ) : (
            <p className="note">No eSIM on this booking.</p>
          )}
        </div>
      )}
    </>
  );
}
