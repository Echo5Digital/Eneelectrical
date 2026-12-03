import type { Metadata } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.eneelectrical.com"),
  title: {
    default: "ENE Electrical | Licensed Electricians in Houston & Katy, TX",
    template: "%s | ENE Electrical",
  },
  description:
    "Licensed electricians serving Houston, Katy, and the surrounding metro. Panel upgrades, EV charger installation, lighting, generators, and 24/7 electrical repair.",
};

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

// Sitewide JSON-LD (Organization/LocalBusiness + WebSite). Injected as a literal
// object by project-writer.ts from verified facts only — never from AI output —
// so this can never contain a fabricated address, phone, or credential.
const SITEWIDE_SCHEMA = [{"@context":"https://schema.org","@type":"LocalBusiness","name":"ENE Electrical","url":"https://www.eneelectrical.com","address":{"@type":"PostalAddress","streetAddress":"Katy, TX 77494"},"areaServed":"Houston and Katy, TX metro including Katy, Energy Corridor, Southwest Houston, Cinco Ranch, Fulshear, Memorial, Spring Branch, Westchase, Brookshire, Richmond, TX"},{"@context":"https://schema.org","@type":"WebSite","name":"ENE Electrical","url":"https://www.eneelectrical.com"}];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-white text-gray-900 antialiased">
        {SITEWIDE_SCHEMA.map((schema: Record<string, unknown>, i: number) => (
          <script
            key={i}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
          />
        ))}
        {children}
      </body>
      {GA_ID ? <GoogleAnalytics gaId={GA_ID} /> : null}
    </html>
  );
}
