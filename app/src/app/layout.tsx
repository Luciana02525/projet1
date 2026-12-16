import type { Metadata } from "next";
import "./globals.css";

/** Métadonnées SEO et titre global du site Snack Traiteur M. PAYET. */
export const metadata: Metadata = {
  title: "Snack Traiteur M. PAYET — Commande du midi",
  description:
    "Commandez votre barquette du midi rapidement entre 10h00 et 11h00 chez Snack Traiteur M. PAYET.",
};

/** Enveloppe HTML racine commune à toutes les routes (langue française). */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
