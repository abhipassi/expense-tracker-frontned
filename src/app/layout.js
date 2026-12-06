import { Geist, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { MotionConfig } from "motion/react";
import "./globals.css";
import { QueryProvider } from "@/providers/QueryProvider";
import { ThemeProvider } from "@/providers/ThemeProvider";
import { Toaster } from "@/components/ui/sonner";
import { ServiceWorkerRegister } from "@/components/common/ServiceWorkerRegister";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = JetBrains_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Transit/signage-register grotesk for the landing page's own display voice
// (boarding-pass / ticket visual world — see .impeccable/surfaces/src-app-page-js.md).
// Loaded globally so the CSS var is always available, but only the landing
// page opts into it via the `font-display` utility; every other page keeps
// Geist Sans untouched in this pass.
const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
});

export const metadata = {
  title: "Expense Tracker",
  description: "Track expenses, income, budgets and accounts in one place.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/favicon-16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Expenses",
  },
};

export const viewport = {
  themeColor: "#f7f8fa",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${spaceGrotesk.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        {/* reducedMotion="user" makes every motion.* animation in the app
            honor the OS-level prefers-reduced-motion setting automatically. */}
        <MotionConfig reducedMotion="user">
          <ThemeProvider>
            <QueryProvider>
              {children}
              <Toaster />
              <ServiceWorkerRegister />
            </QueryProvider>
          </ThemeProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
