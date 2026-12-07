import { EventLog } from "@/components/event-log";
import { MountedPicker } from "./mounted-picker";

export default function ReactPage() {
  return (
    <>
      <h1>Picker from code</h1>
      <p className="lead">
        For apps that build pages in JavaScript: <code>CuppaEmbed.mount()</code> puts the picker in a slot, and the app
        sets <code>destination</code> and <code>quantity</code> whenever the trip changes. The basket below is React state,
        filled from <code>onChange</code>.
      </p>
      <MountedPicker publishableKey={process.env.NEXT_PUBLIC_CUPPA_PUBLISHABLE_KEY ?? ""} />
      <EventLog />
    </>
  );
}
