import { EventLog } from "@/components/event-log";
import { HostedDemo } from "./hosted-demo";

export default function HostedPage() {
  return (
    <>
      <h1>Hosted embed — Cuppa takes payment</h1>
      <p className="lead">
        One tag, no server code. The traveller picks a destination and a plan, then pays on Cuppa&apos;s checkout. The sale
        counts for the partner as the embed. Needs the partner&apos;s hosted shop switched on by Cuppa.
      </p>
      <HostedDemo publishableKey={process.env.NEXT_PUBLIC_CUPPA_HOSTED_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_CUPPA_PUBLISHABLE_KEY || ""} />
      <EventLog />
    </>
  );
}
