import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Snack Traiteur M. PAYET — Commande du midi",
  description:
    "Commandez votre barquette du midi rapidement entre 10h00 et 11h00 chez Snack Traiteur M. PAYET.",
};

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
