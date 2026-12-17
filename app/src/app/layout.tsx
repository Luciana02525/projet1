import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

/** Police principale chaleureuse et lisible sur mobile comme sur ordinateur. */
const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

/** Métadonnées SEO, favicon et titre global du site Snack Traiteur M. PAYET. */
export const metadata: Metadata = {
  title: "Snack Traiteur M. PAYET — Cuisine de La Réunion",
  description:
    "Commandez votre barquette de cuisine traditionnelle de La Réunion entre 10h00 et 11h00 chez Snack Traiteur M. PAYET.",
  icons: {
    icon: "/images/logo-snack-payet.jpg",
  },
};

/** Enveloppe HTML racine commune à toutes les routes (langue française). */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={plusJakarta.variable}>
      <body className="min-h-screen bg-[#FCF8F0] font-sans text-stone-900 antialiased">
        {children}
      </body>
    </html>
  );
}
