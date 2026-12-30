import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "./globals.css";
import { Analytics } from "@/components/Analytics";
import { BackToTop } from "@/components/BackToTop";
import { SupabaseProvider } from "@/components/SupabaseProvider";
import { Footer } from "@/components/Footer";
import { HeaderClient } from "@/components/HeaderClient";
import { JsonLd } from "@/components/JsonLd";
import { ToastProvider } from "@/components/ui/Primitives";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/metadata";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} – Free Mock Tests, PYQs & Exam Preparation`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "Exam Prep India",
    "competitive exams India",
    "free mock tests",
    "previous year questions",
    "JEE Main",
    "NEET UG",
    "CUET",
    "UPSC Civil Services",
    "SSC CGL",
    "IBPS PO",
  ],
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "education",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME} – Free Mock Tests, PYQs & Exam Preparation`,
    description: SITE_DESCRIPTION,
    images: [{ url: `${SITE_URL}/og`, width: 1200, height: 630, alt: `${SITE_NAME} – ${SITE_TAGLINE}` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} – Free Mock Tests, PYQs & Exam Preparation`,
    description: SITE_DESCRIPTION,
    images: [`${SITE_URL}/og`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  verification: {
    google: "vWi8giYZRnoo1D4hvqbrOagGW2BhswusIKRweWVQOVU",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#3730a3",
};

const themeScript = `(function(){try{var stored=localStorage.getItem('ep-theme');var dark=stored==='dark'||(!stored&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(dark){document.documentElement.classList.add('dark');}}catch(e){}})();`;

const siteGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      inLanguage: "en-IN",
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/search?q={search_term_string}` },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "EducationalOrganization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/icon.svg`,
      description: SITE_DESCRIPTION,
      slogan: SITE_TAGLINE,
    },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased selection:bg-indigo-700 selection:text-white dark:bg-slate-950 dark:text-slate-100">
        <JsonLd data={siteGraph} />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-indigo-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        <SupabaseProvider>
          <ToastProvider>
            <HeaderClient />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <Footer />
            <BackToTop />
            <Analytics />
          </ToastProvider>
        </SupabaseProvider>
      </body>
    </html>
  );
}
