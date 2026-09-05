import type { Metadata } from "next";
import { Playfair_Display, Lato, Cormorant_Garamond } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Providers } from "@/components/Providers";
import CartDrawer from "@/components/CartDrawer";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-playfair",
  display: "swap",
});

const lato = Lato({
  subsets: ["latin"],
  weight: ["300", "400", "700", "900"],
  variable: "--font-lato",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://vijoscreations.com";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "Vijos Creations | Luxury Handmade Jewellery | Natural Stones & Diamonds",
    template: "%s | Vijos Creations",
  },
  description: "Where Elegance Meets Heritage. Discover our premium handcrafted jewellery collection featuring natural stones, gold, and diamonds. Custom bridal jewellery and accessories.",
  keywords: "luxury jewellery, handmade jewellery, diamond necklace, natural stone jewellery, bridal jewellery, Vijos Creations, fine jewellery India, gemstone jewellery, gold jewellery",
  authors: [{ name: "Vijos Creations" }],
  creator: "Vijos Creations",
  publisher: "Vijos Creations",
  formatDetection: {
    telephone: true,
    email: true,
    address: true,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Vijos Creations",
    title: "Vijos Creations | Luxury Handmade Jewellery | Natural Stones & Diamonds",
    description: "Where Elegance Meets Heritage. Premium handcrafted jewellery collection featuring natural stones, gold, and diamonds.",
    url: baseUrl,
    images: [{ url: "/images/hero_banner.png", width: 1920, height: 1080, alt: "Vijos Creations Luxury Jewellery" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Vijos Creations | Luxury Handmade Jewellery",
    description: "Where Elegance Meets Heritage. Premium handcrafted jewellery collection.",
    images: ["/images/hero_banner.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${playfair.variable} ${lato.variable} ${cormorant.variable} font-sans antialiased bg-white text-gray-900`}
      >
        <Providers>
          <CartDrawer />
          {children}
        </Providers>
        <Script id="json-ld-structured-data" type="application/ld+json" strategy="beforeInteractive">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "Vijos Creations",
            url: baseUrl,
            description: "Where Elegance Meets Heritage. Premium handcrafted jewellery collection.",
            potentialAction: {
              "@type": "SearchAction",
              target: {
                "@type": "EntryPoint",
                urlTemplate: `${baseUrl}/shop?search={search_term_string}`,
              },
              "query-input": "required name=search_term_string",
            },
          })}
        </Script>
      </body>
    </html>
  );
}
