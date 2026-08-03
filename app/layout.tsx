import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GeoLoco — Localized Neighborhood GeoGuessr Mini-Game",
  description: "Drop into 360° Street View panoramas strictly within 2-5km of your current location. Guess your own neighborhood in this Neo-Pop mini-game!",
  keywords: ["GeoGuessr", "Geolocation", "Street View", "Pune", "Local Mini-game", "GeoLoco"],
  openGraph: {
    title: "GeoLoco — Localized Neighborhood GeoGuessr Mini-Game",
    description: "Explore your neighborhood in 360° Street View panoramas within a 3km radius!",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-cream text-deep-black font-sans min-h-screen">
        {children}
      </body>
    </html>
  );
}
