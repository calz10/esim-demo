"use client";

import { useEffect, useRef, useState } from "react";
import type { CuppaCheckout } from "@/types/cuppa";

export function HostedDemo({ publishableKey }: { publishableKey: string }) {
  const esim = useRef<HTMLElement>(null);
  const [where, setWhere] = useState("");
  const [openMyself, setOpenMyself] = useState(false);
  const [intercepted, setIntercepted] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  // cuppa:checkout is cancelable: cancel it to open checkout yourself (an in-app browser, say).
  useEffect(() => {
    const el = esim.current;
    if (!el) return;
    const onCheckout = (event: Event) => {
      const detail = (event as CustomEvent<CuppaCheckout>).detail;
      // A test key where checkout takes real payments: nothing opens; show why.
      if (detail.preview || !detail.url) return setPreview(`${detail.plan.name}: ${detail.message ?? "checkout is a preview with this key"}`);
      if (!openMyself) return; // let the loader open Cuppa's checkout in this window
      event.preventDefault();
      setIntercepted(detail.url);
      window.open(detail.url, "_blank", "noopener");
    };
    el.addEventListener("cuppa:checkout", onCheckout);
    return () => el.removeEventListener("cuppa:checkout", onCheckout);
  }, [openMyself]);

  if (!publishableKey) {
    return <p className="warn">Set NEXT_PUBLIC_CUPPA_PUBLISHABLE_KEY (a pk_test_ key) to show the picker.</p>;
  }

  return (
    <>
      <div className="panel">
        <div className="row">
          <label>
            Destination (optional)
            <input value={where} onChange={(e) => setWhere(e.target.value)} placeholder="Empty: the picker asks" />
          </label>
          <label style={{ flexDirection: "row", alignItems: "center", display: "flex", gap: 8 }}>
            <input type="checkbox" checked={openMyself} onChange={(e) => setOpenMyself(e.target.checked)} />
            Open checkout in a new tab myself
          </label>
        </div>
      </div>

      <div className="panel">
        <cuppa-esim ref={esim} mode="hosted" publishable-key={publishableKey} destination={where || undefined} />
      </div>

      {intercepted && (
        <p className="note">
          Opened by this page: <code>{intercepted}</code>
        </p>
      )}
      {preview && <p className="note">Preview: {preview}</p>}
      {publishableKey.startsWith("pk_test_") ? (
        <p className="note">
          Test key: the picker shows your real plans, but where Cuppa&apos;s checkout takes real payments (app.cuppa.so)
          the buttons only preview. Set NEXT_PUBLIC_CUPPA_HOSTED_PUBLISHABLE_KEY to a pk_live_ key to check out, or
          point this site at staging and pay with 4242 4242 4242 4242.
        </p>
      ) : (
        <p className="warn">
          Live key: checkout takes a real card payment and sends a real eSIM. Refund it from Stripe afterwards if it was
          only a test.
        </p>
      )}
    </>
  );
}
