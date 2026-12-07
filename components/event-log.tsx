"use client";

import { useEffect, useState } from "react";

const EVENTS = ["cuppa:ready", "cuppa:change", "cuppa:checkout", "cuppa:error"] as const;

/** Shows every cuppa:* event fired on the page, newest first. */
export function EventLog() {
  const [lines, setLines] = useState<string[]>([]);
  useEffect(() => {
    const onEvent = (event: Event) => {
      const detail = (event as CustomEvent).detail;
      const time = new Date().toLocaleTimeString();
      setLines((prev) => [`${time}  ${event.type}  ${JSON.stringify(detail)}`, ...prev].slice(0, 30));
    };
    for (const type of EVENTS) document.addEventListener(type, onEvent);
    return () => {
      for (const type of EVENTS) document.removeEventListener(type, onEvent);
    };
  }, []);
  return (
    <>
      <h2>Events from the picker</h2>
      <pre>{lines.length ? lines.join("\n") : "Nothing yet."}</pre>
    </>
  );
}
