import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NaijaImport - Check 1688 Price Before You Pay Agent",
  description:
    "Mini importers, check real 1688 factory price + shipping + customs before you pay any agent. No more agent wahala. No more fake prices.",
  keywords: ["1688", "mini importation", "Kano", "NaijaImport", "import from China", "Taobao"],
  openGraph: {
    title: "NaijaImport - Check 1688 Price Before You Pay Agent",
    description:
      "Check real 1688 price + shipping + customs. Send product to your agent on WhatsApp in 1 click.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F7F7F5] text-[#111111]">
        {children}
      </body>
    </html>
  );
}
