export default function ShopPage() {
  const shop = process.env.NEXT_PUBLIC_CUPPA_SHOP_URL?.trim();
  const link = shop ? `${shop}${shop.includes("?") ? "&" : "?"}source=demo_site&campaign=shop_page` : null;
  return (
    <>
      <h1>Hosted shop link — no code</h1>
      <p className="lead">
        Your Cuppa shop is a page Cuppa hosts with your branding and plans. Link to it from confirmation emails, a
        &quot;My trips&quot; screen or an app button. <code>source</code> and <code>campaign</code> show up in your funnel.
      </p>
      {link ? (
        <div className="panel">
          <p>
            <a href={link}>Get a travel eSIM →</a>
          </p>
          <p className="note">
            <code>{link}</code>
          </p>
        </div>
      ) : (
        <p className="warn">
          Set NEXT_PUBLIC_CUPPA_SHOP_URL to your shop link, from the dashboard under Developers → Hosted (for example
          https://app.cuppa.so/your-shop/store).
        </p>
      )}
    </>
  );
}
