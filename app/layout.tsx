import type { Metadata, Viewport } from "next";
import { Caveat, Manrope, Source_Serif_4 } from "next/font/google";
import { site } from "./portfolio";
import { SiteHeader } from "./components/site-header";
import { Sidebar } from "./components/sidebar";
import "./globals.css";

const sans = Manrope({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});
const serif = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-serif",
});
const handwriting = Caveat({
  subsets: ["latin"],
  weight: "500",
  display: "swap",
  variable: "--font-hand",
});
const title =
  "Pranav Thukral — Computer Science at Waterloo & Business at Laurier";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: "%s | Pranav Thukral" },
  description: site.description,
  authors: [{ name: site.name }],
  creator: site.name,
  openGraph: {
    type: "website",
    url: site.url,
    title,
    description: site.description,
    siteName: site.name,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: site.description,
  },
};

export const viewport: Viewport = {
  themeColor: "#fcfbf7",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en-CA"
      className={`${sans.variable} ${serif.variable} ${handwriting.variable}`}
    >
      <body>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <div className="site-shell">
          <Sidebar />
          <SiteHeader />
          {children}
        </div>
      </body>
    </html>
  );
}
