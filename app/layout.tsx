import type { Metadata } from "next";
import { VT323 } from "next/font/google";
import { Shell } from "@/components/Shell";
import "./globals.css";

const vt323 = VT323({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-vt323",
});

export const metadata: Metadata = {
  title: "Japan Path",
  description: "Funded robotics graduate study in Japan — scholarships, labs, official contacts, and letters.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={vt323.variable}>
      <body className="font-vt antialiased">
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
