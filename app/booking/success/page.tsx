import Link from "next/link";
import { money } from "@/lib/booking";
import { fulfil } from "@/lib/fulfil";

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { session_id } = await searchParams;
  let booking: Awaited<ReturnType<typeof fulfil>> | null = null;
  let error = "No payment to show";
  if (session_id) {
    try {
      booking = await fulfil(session_id);
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    }
  }

  if (!booking) {
    return (
      <>
        <h1>Booking not completed</h1>
        <p className="warn">{error}</p>
        <p className="note">If you paid, refresh this page to try again. It won&apos;t charge or create anything twice.</p>
        <Link href="/booking">Back to booking</Link>
      </>
    );
  }

  return (
    <>
      <h1>Booking {booking.orderId}</h1>
      <div className="panel">
        <div className="line">
          <span>Paid on Stripe (test mode)</span>
          <b>{money(booking.totalMinor)}</b>
        </div>
        {booking.fulfilments.length ? (
          <>
            <table>
              <tbody>
                {booking.fulfilments.map((f) => (
                  <tr key={f.fulfilmentId}>
                    <td>{f.itemId}</td>
                    <td>
                      <code>{f.fulfilmentId}</code>
                    </td>
                    <td>
                      {f.status} · billing {f.billing?.status ?? "-"}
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
      <Link href="/booking">Make another booking</Link>
    </>
  );
}
