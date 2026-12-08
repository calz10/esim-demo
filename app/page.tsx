import Link from "next/link";

const set = (value: string | undefined) => (value && value.trim() ? "set" : "missing");

export default function Home() {
  const config = [
    ["NEXT_PUBLIC_CUPPA_EMBED_JS", process.env.NEXT_PUBLIC_CUPPA_EMBED_JS ?? "(default) https://js.cuppa.so/v1/embed.js"],
    ["CUPPA_API_URL", process.env.CUPPA_API_URL ?? "(default) https://api.cuppa.so/v1"],
    ["NEXT_PUBLIC_CUPPA_PUBLISHABLE_KEY", set(process.env.NEXT_PUBLIC_CUPPA_PUBLISHABLE_KEY)],
    ["CUPPA_SECRET_KEY", set(process.env.CUPPA_SECRET_KEY)],
    ["STRIPE_SECRET_KEY", set(process.env.STRIPE_SECRET_KEY)],
    [
      "NEXT_PUBLIC_CUPPA_HOSTED_PUBLISHABLE_KEY",
      process.env.NEXT_PUBLIC_CUPPA_HOSTED_PUBLISHABLE_KEY?.trim() ? "set" : "(optional) only to take a real hosted order",
    ],
    ["NEXT_PUBLIC_CUPPA_SHOP_URL", process.env.NEXT_PUBLIC_CUPPA_SHOP_URL || "missing (only the shop link page needs it)"],
  ];
  return (
    <>
      <h1>Add a travel eSIM to a booking</h1>
      <p className="lead">Wanderly Travel is a pretend partner. Each page shows one way a partner sells Cuppa eSIMs.</p>
      <div className="cards">
        <Link className="card" href="/booking">
          <b>Embedded picker</b>
          <small>You take payment. The eSIM is added to a $9 airport transfer; your server prices it and creates the eSIM.</small>
        </Link>
        <Link className="card" href="/react">
          <b>Picker from code</b>
          <small>The same picker mounted from a React component, following the trip and travellers you pick.</small>
        </Link>
        <Link className="card" href="/hosted">
          <b>Hosted embed</b>
          <small>Cuppa takes payment. Pick a destination and plan, then pay on Cuppa&apos;s checkout.</small>
        </Link>
        <Link className="card" href="/shop">
          <b>Hosted shop link</b>
          <small>No code: a link to your Cuppa shop, for emails and app buttons.</small>
        </Link>
      </div>
      <h2>Configuration</h2>
      <table>
        <tbody>
          {config.map(([name, value]) => (
            <tr key={name}>
              <td>
                <code>{name}</code>
              </td>
              <td className={value.startsWith("missing") ? "bad" : "ok"}>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="note">
        No site setup in the Cuppa dashboard: test keys show the picker on any site, and so do live keys unless you lock
        them to your own sites under Settings → Branding → Allowed origins.
      </p>
    </>
  );
}
