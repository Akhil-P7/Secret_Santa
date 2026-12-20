import type { Metadata, Viewport } from "next";
import { Fraunces, Nunito } from "next/font/google";
import { AppStateProvider } from "@/components/AppState";
import Header from "@/components/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: "Who’s My Santa?",
  applicationName: "Who’s My Santa?",
  description: "A fair, private Secret Santa for friends in different cities.",
  openGraph: { siteName: "Who’s My Santa?", title: "Who’s My Santa?", description: "A fair, private Secret Santa for friends in different cities." },
};

export const viewport: Viewport = { themeColor: "#f4f9fe", width: "device-width", initialScale: 1 };

const fraunces = Fraunces({ subsets: ["latin"], weight: ["600"], style: ["normal", "italic"], variable: "--font-fraunces" });
const nunito = Nunito({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-nunito" });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${fraunces.variable} ${nunito.variable}`}>
      <body className="antialiased">
        <AppStateProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-3 focus:font-bold focus:text-glacier focus:shadow-frost"
          >
            Skip to content
          </a>
          <Header />
          <div id="main" className="relative z-10">
            {children}
          </div>
        </AppStateProvider>
      </body>
    </html>
  );
}
