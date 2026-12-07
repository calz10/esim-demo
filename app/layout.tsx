import type { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "Wanderly Travel — Cuppa eSIM demo",
  description: "A sample partner site selling Cuppa travel eSIMs.",
};

const EMBED_JS = process.env.NEXT_PUBLIC_CUPPA_EMBED_JS ?? "https://js.cuppa.so/v1/embed.js";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="top">
          <Link href="/" className="brand">
            Wanderly <span>Travel</span>
          </Link>
          <nav>
            <Link href="/booking">Embedded</Link>
            <Link href="/react">From code</Link>
            <Link href="/hosted">Hosted embed</Link>
            <Link href="/shop">Shop link</Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer>Demo partner site · eSIMs by Cuppa · test keys only</footer>
        {/* The Cuppa loader: defines <cuppa-esim> and window.CuppaEmbed. Load it once per page. */}
        <Script src={EMBED_JS} strategy="afterInteractive" />
      </body>
    </html>
  );
}
