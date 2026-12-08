import { EventLog } from "@/components/event-log";
import { BookingForm } from "./booking-form";

export default function BookingPage() {
  return (
    <>
      <h1>Embedded picker — you take payment</h1>
      <p className="lead">
        Airport transfers at $9 each. Type where you&apos;re going and the eSIM offer appears; tick a plan and the total
        updates. On Pay, this site&apos;s server prices the eSIM from Cuppa and charges the total on Stripe (test mode).
        Once paid, it creates one eSIM per traveller.
      </p>
      <BookingForm publishableKey={process.env.NEXT_PUBLIC_CUPPA_PUBLISHABLE_KEY ?? ""} />
      <EventLog />
    </>
  );
}
