import type { Metadata, Viewport } from "next";
import { Geist_Mono, Nunito } from "next/font/google";
import { Header } from "@/components/Header";
import "./globals.css";

const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Zitwerk CRM",
  description: "Demo CRM voor Zitwerk",
};

// The Zitwerk brand look is light-only; this also stops the browser's automatic dark mode
// from inverting the colors (black background, white text on yellow).
export const viewport: Viewport = {
  colorScheme: "only light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="nl" className={`${nunito.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-surface font-sans text-ink">
        <Header />
        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
}
