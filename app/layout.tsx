import type React from "react"
import type { Metadata, Viewport } from "next"
import { JetBrains_Mono } from "next/font/google"
import { ThemeProvider } from "@/components/theme-provider"
import { LanguageProvider } from "@/components/language-provider"
import StoreProvider from "@/store/StoreProvider"
import "./globals.css"

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
  variable: "--font-jetbrains-mono",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL("https://www.noxur05.com"),
  alternates: {
    canonical: "https://www.noxur05.com",
  },
  title: {
    default: "noxur05 | Bagtiyar Rejepov",
    template: "%s | noxur05",
  },
  description:
    "Bagtiyar Rejepov (noxur05) — full-stack engineer from Turkmenistan, based in Tsukuba, Japan. Django, React, Next.js, Python on GCP. Building production web apps end to end.",
  generator: "noxur05",
  keywords: [
    "noxur05",
    "noxur 05",
    "nohur05",
    "Bagtiyar Rejepov",
    "Bagtyyar Rejepov",
    "Bagtyyar Rejepow",
    "full-stack developer",
    "web developer",
    "portfolio",
    "Django",
    "React",
    "Next.js",
    "Python",
    "JavaScript",
  ],
  authors: [{ name: "Bagtiyar Rejepov", url: "https://www.noxur05.com" }],
  creator: "Bagtiyar Rejepov",

  icons: {
    icon: [
      { url: "/favicon_io/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon_io/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon_io/favicon.ico" },
    ],
    apple: "/favicon_io/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
  openGraph: {
    siteName: "noxur05",
    title: "noxur05 | Bagtiyar Rejepov - Full Stack Developer",
    description:
      "Bagtiyar Rejepov (noxur05) — full-stack engineer from Turkmenistan, based in Tsukuba, Japan. Django, React, Next.js, Python on GCP.",
    url: "https://www.noxur05.com",
    type: "website",
    images: [
      {
        url: "https://www.noxur05.com/favicon_io/android-chrome-512x512.png",
        width: 512,
        height: 512,
        alt: "noxur05 avatar - Bagtiyar Rejepov",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@noxur05",
    creator: "@noxur05",
    title: "noxur05 | Bagtiyar Rejepov - Full Stack Developer",
    description:
      "Bagtiyar Rejepov (noxur05) — full-stack engineer from Turkmenistan, based in Tsukuba, Japan. Django, React, Next.js, Python on GCP.",
    images: ["https://www.noxur05.com/favicon_io/android-chrome-512x512.png"],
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
    yandex: "579cf06cc945fa8a",
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0a0b",
  // on mobile, shrink the layout viewport when the on-screen keyboard opens so
  // the fixed status bar / terminal prompt stay above it instead of being covered
  interactiveWidget: "resizes-content",
}

const themeInitScript = `(function(){try{var t=localStorage.getItem('br_theme')||'dark';document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();`

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Person",
    "name": "Bagtiyar Rejepov",
    "alternateName": [
      "noxur05",
      "noxur 05",
      "nohur05",
      "Bagtyyar Rejepov",
      "Bagtyyar Rejepow",
    ],
    "description":
      "Personal portfolio of noxur05, a full-stack developer specializing in modern web technologies.",
    "url": "https://www.noxur05.com",
    "jobTitle": "Software Developer",
    "sameAs": [
      "https://github.com/noxur05",
      "https://www.linkedin.com/in/bagtiyar-rejepov-20a683343/",
    ],
    "knowsAbout": ["Python", "JavaScript", "React", "Django", "Next.js", "Web Development"],
    "image": "https://www.noxur05.com/favicon_io/android-chrome-512x512.png",
  }

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={jetbrainsMono.variable}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body>
        <StoreProvider>
          <ThemeProvider
            attribute="data-theme"
            defaultTheme="dark"
            enableSystem={false}
            storageKey="br_theme"
            themes={["light", "dark"]}
          >
            <LanguageProvider>{children}</LanguageProvider>
          </ThemeProvider>
        </StoreProvider>
      </body>
    </html>
  )
}
