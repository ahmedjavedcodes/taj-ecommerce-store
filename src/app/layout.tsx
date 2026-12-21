import type { Metadata, Viewport } from "next";
import { Archivo, Imperial_Script } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  weight: ["400", "500", "700", "800"],
  subsets: ["latin"],
  display: "swap",
});

/** Only for the small script lines above headings. */
const imperialScript = Imperial_Script({
  variable: "--font-imperial-script",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "TAJ | Handbags, Lahore", template: "%s | TAJ" },
  description: "Handbags from Lahore. Clutches, cross-body bags, totes and more. Cash on delivery across Pakistan.",
  openGraph: { siteName: "TAJ", locale: "en_PK", type: "website" },
};

export const viewport: Viewport = { themeColor: "#0E0E0E" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable} ${imperialScript.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
