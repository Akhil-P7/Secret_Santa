import { Fraunces, Nunito } from "next/font/google";
import Header from "@/components/Header";
import "./globals.css";

export const metadata = { title: "Secret Santa, Sorted" };

const fraunces = Fraunces({ subsets: ["latin"], weight: ["600"], variable: "--font-fraunces" });
const nunito = Nunito({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-nunito" });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${nunito.variable}`}>
      <body>
        <Header />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
