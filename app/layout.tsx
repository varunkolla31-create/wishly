import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter } from "next/font/google";
import { Providers } from "@/components/providers";
import { siteUrl } from "@/lib/config-public";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

// SF Pro ships per-OS and cannot be bundled, so the sans stack resolves the
// system Apple face first and falls back to Inter elsewhere.
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

// One resolver for the public origin, shared with the sitemap, robot rules,
// canonical URLs, OG tags and media links. Switching to a custom domain is a
// NEXT_PUBLIC_SITE_URL change and nothing else.
const appUrl = siteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  applicationName: "Wishly",
  title: {
    default: "Wishly — a wish they can unlock",
    template: "%s · Wishly",
  },
  description:
    "Create a password-protected wish page for any occasion, alone or with friends. Send the link, share the password, and let them unlock something made just for them.",
  openGraph: {
    type: "website",
    siteName: "Wishly",
    title: "Wishly — a wish they can unlock",
    description:
      "A password-protected wish page they open like a gift. Birthdays, weddings, thank-yous and everything in between.",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Wishly — a wish they can unlock",
    description:
      "Create a password-protected wish page and share it with a link.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#121212" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-env={process.env.NODE_ENV}
    >
      <body
        className={`${inter.variable} ${instrumentSerif.variable} font-sans antialiased`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
