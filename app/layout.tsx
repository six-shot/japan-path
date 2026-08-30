import type { Metadata, Viewport } from "next";
import { Bebas_Neue, Noto_Sans_JP } from "next/font/google";
import { I18nProvider } from "@/components/I18nProvider";
import { Shell } from "@/components/Shell";
import "./globals.css";

const bebas = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bebas",
});

const noto = Noto_Sans_JP({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-jp",
});

export const metadata: Metadata = {
  title: "Japan Path",
  description: "Funded robotics graduate study in Japan — scholarships, labs, official contacts, and letters.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bebas.variable} ${noto.variable}`}>
      <body className="font-sans antialiased">
        <I18nProvider>
          <Shell>{children}</Shell>
        </I18nProvider>
      </body>
    </html>
  );
}
