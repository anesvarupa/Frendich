import type { Metadata } from "next";
import { DM_Sans, Instrument_Serif, Manrope } from "next/font/google";
import { MotionProvider } from "@/components/motion/motion-provider";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "latin-ext"],
  weight: ["700", "800"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  display: "swap",
});

function resolveMetadataBase(): URL {
  const configured = process.env.BETTER_AUTH_URL?.trim();
  const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const fallback = productionHost
    ? `https://${productionHost}`
    : "https://frendich.vercel.app";

  try {
    return new URL(configured || fallback);
  } catch {
    return new URL("https://frendich.vercel.app");
  }
}

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
  title: "Frendich",
  description: "One daily question, shared privately with your circle of friends.",
  openGraph: {
    title: "Frendich",
    description:
      "One daily question, shared privately with your circle of friends.",
    type: "website",
    siteName: "Frendich",
  },
  twitter: {
    card: "summary_large_image",
    title: "Frendich",
    description:
      "One daily question, shared privately with your circle of friends.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${manrope.variable} ${dmSans.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-paper text-ink font-sans flex flex-col">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
