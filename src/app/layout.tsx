import type { Metadata } from "next";
import Link from "next/link";
import Navigation from "@/components/Navigation";
import { Icone } from "@/components/Icones";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mes médicaments",
  description: "Planning hebdomadaire des médicaments, repas par repas",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <header className="entete">
          <Link href="/" className="marque">
            <span className="marque-logo"><Icone nom="pilule" taille={18} /></span>
            Mes médicaments
          </Link>
          <Navigation />
        </header>
        <main className="page">{children}</main>
        <footer className="pied">Cet outil aide à organiser les prises ; il ne remplace pas l’avis d’un professionnel de santé.</footer>
      </body>
    </html>
  );
}
