"use client";

import { useEffect, useRef, useState } from "react";
import type { CuppaChange, CuppaEsimElement } from "@/types/cuppa";
import { money } from "@/lib/booking";

const TRIPS = [
  { label: "Tokyo, Japan", country: "Japan" },
  { label: "Manila, the Philippines", country: "the Philippines" },
  { label: "Bangkok, Thailand", country: "Thailand" },
  { label: "No trip selected", country: "" },
];

export function MountedPicker({ publishableKey }: { publishableKey: string }) {
  const slot = useRef<HTMLDivElement>(null);
  const picker = useRef<CuppaEsimElement | null>(null);
  const [trip, setTrip] = useState(TRIPS[0]!.country);
  const [travellers, setTravellers] = useState(1);
  const [line, setLine] = useState<CuppaChange | null>(null);
  const [loaded, setLoaded] = useState(false);

  // Mount once the loader script has run: whenDefined resolves after it defines
  // <cuppa-esim>, and window.CuppaEmbed is set by then.
  useEffect(() => {
    if (!publishableKey) return;
    let cancelled = false;
    customElements.whenDefined("cuppa-esim").then(() => {
      if (cancelled || picker.current || !slot.current || !window.CuppaEmbed) return;
      picker.current = window.CuppaEmbed.mount(slot.current, {
        publishableKey,
        currency: "USD",
        onChange: (detail: CuppaChange) => setLine(detail.offerId ? detail : null),
      });
      setLoaded(true);
    });
    return () => {
      cancelled = true;
      picker.current?.remove();
      picker.current = null;
    };
  }, [publishableKey]);

  // The app owns the trip; the picker follows it.
  useEffect(() => {
    if (picker.current) picker.current.destination = trip;
  }, [trip, loaded]);
  useEffect(() => {
    if (picker.current) picker.current.quantity = String(travellers);
  }, [travellers, loaded]);

  if (!publishableKey) {
    return <p className="warn">Set NEXT_PUBLIC_CUPPA_PUBLISHABLE_KEY (a pk_test_ key) to show the picker.</p>;
  }

  return (
    <>
      <div className="panel">
        <div className="row">
          <label>
            Trip
            <select value={trip} onChange={(e) => setTrip(e.target.value)}>
              {TRIPS.map((t) => (
                <option key={t.label} value={t.country}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Travellers
            <select value={travellers} onChange={(e) => setTravellers(Number(e.target.value))}>
              {[1, 2, 3].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <div className="panel">
        <div ref={slot} />
        {!loaded && <p className="note">Loading the picker…</p>}
      </div>
      <div className="panel">
        <b>Basket (React state)</b>
        {line?.plan ? (
          <div className="line">
            <span>
              {line.plan.name} × {line.quantity}
            </span>
            <span>{money(line.line.amountMinor, line.line.currency)}</span>
          </div>
        ) : (
          <p className="note">No eSIM in the basket.</p>
        )}
      </div>
    </>
  );
}
