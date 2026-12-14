import type { Metadata } from "next";
import localFont from "next/font/local";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

// The fonts live in app/fonts rather than coming from next/font/google, so a
// build never depends on Google Fonts. (Google sometimes answers build
// servers with font URLs that Next 16.1's loader can't parse, which failed
// production deploys.) Each file is the variable-weight latin subset that
// Google Fonts serves, byte for byte. Licenses: app/fonts/OFL-*.txt.
const playfair = localFont({
  variable: "--font-playfair",
  src: [
    { path: "./fonts/playfair-display-latin.woff2", weight: "400 900", style: "normal" },
    { path: "./fonts/playfair-display-italic-latin.woff2", weight: "400 900", style: "italic" },
  ],
  adjustFontFallback: "Times New Roman",
});

const jetbrains = localFont({
  variable: "--font-jetbrains",
  src: "./fonts/jetbrains-mono-latin.woff2",
  weight: "400 500",
});

const outfit = localFont({
  variable: "--font-outfit",
  src: "./fonts/outfit-latin.woff2",
  weight: "100 900",
});

const siteUrl = SITE_URL;

export const metadata: Metadata = {
  title: {
    default: "Rakibul Hasan — Senior Frontend Developer | React & Next.js Expert",
    template: "%s | Rakibul Hasan",
  },
  description:
    "Senior Frontend Developer with 5+ years of experience building scalable web applications with React, Next.js, and TypeScript. Shipped travel platforms serving 50K+ users and real-time delivery systems. Based in Dhaka, available globally.",
  keywords: [
    "Rakibul Hasan",
    "Rakibul Hasan portfolio",
    "Rakibul Hasan frontend developer",
    "Senior Frontend Developer",
    "Frontend Developer Bangladesh",
    "React Developer",
    "Next.js Developer",
    "TypeScript Developer",
    "Web Developer Dhaka",
    "Frontend Engineer",
    "React Expert",
    "Portfolio",
    "Hire Frontend Developer",
    "TechnoNext",
    "FirstTrip Developer",
  ],
  authors: [{ name: "Rakibul Hasan", url: siteUrl }],
  creator: "Rakibul Hasan",
  publisher: "Rakibul Hasan",
  metadataBase: new URL(siteUrl),
  // "./" resolves to each page's own path. "/" made every page, /lab
  // included, declare the home page as its canonical URL.
  alternates: {
    canonical: "./",
  },
  openGraph: {
    title: "Rakibul Hasan — Senior Frontend Developer",
    description:
      "I craft interfaces that perform. 5+ years building scalable web applications with React, Next.js & TypeScript. Shipped products serving 50K+ users.",
    url: siteUrl,
    type: "website",
    siteName: "Rakibul Hasan — Portfolio",
    locale: "en_US",
    // The image comes from app/opengraph-image.tsx.
  },
  // No twitter:image: X falls back to og:image.
  twitter: {
    card: "summary_large_image",
    title: "Rakibul Hasan — Senior Frontend Developer",
    description:
      "I craft interfaces that perform. 5+ years building scalable web apps with React, Next.js & TypeScript.",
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
  verification: {
    // Add your Google Search Console verification code here:
    // google: "your-verification-code",
  },
};

// JSON-LD Structured Data
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Rakibul Hasan",
  jobTitle: "Senior Frontend Developer",
  description:
    "Senior Frontend Developer with 5+ years of experience in React, Next.js, TypeScript. Building scalable and accessible web applications.",
  url: siteUrl,
  image: `${siteUrl}/photo.png`,
  email: "rakib251193@gmail.com",
  telephone: "+8801777871569",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Dhaka",
    addressCountry: "BD",
  },
  sameAs: [
    "https://www.linkedin.com/in/rakibul-hasan-514649130/",
    "https://github.com/rakibul15",
  ],
  knowsAbout: [
    "React",
    "Next.js",
    "TypeScript",
    "JavaScript",
    "Frontend Development",
    "Web Performance",
    "Responsive Design",
    "REST APIs",
    "Redux",
    "Tailwind CSS",
  ],
  worksFor: {
    "@type": "Organization",
    name: "TechnoNext Ltd",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                var theme = localStorage.getItem('theme');
                if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  document.documentElement.classList.add('dark');
                }
              })();
            `,
          }}
        />
      </head>
      <body
        className={`${playfair.variable} ${jetbrains.variable} ${outfit.variable} antialiased`}
      >
        <a
          href="#home"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-accent focus:text-paper focus:px-4 focus:py-2 focus:font-mono focus:text-[11px] focus:tracking-[0.08em] focus:uppercase"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
