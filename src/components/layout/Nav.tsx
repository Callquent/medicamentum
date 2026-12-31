"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icone } from "@/components/ui/Icons";

const LIENS = [
  { href: "/", label: "Planning", icone: "planning" },
  { href: "/medicaments", label: "Médicaments", icone: "pilule" },
];

export default function Navigation() {
  const chemin = usePathname() ?? "/";
  return (
    <nav className="nav" aria-label="Navigation principale">
      {LIENS.map((l) => {
        const actif = l.href === "/" ? chemin === "/" : chemin.startsWith(l.href);
        return (
          <Link key={l.href} href={l.href} className={`nav-lien${actif ? " nav-actif" : ""}`} aria-current={actif ? "page" : undefined}>
            <Icone nom={l.icone} />
            <span>{l.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
