import type { Metadata } from "next";
import Link from "next/link";
import Navigation from "@/components/layout/Nav";
import { Icone } from "@/components/ui/Icons";
import "@/styles/globals.css";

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
            <img src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/logo.svg`} alt="" width={34} height={34} />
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
