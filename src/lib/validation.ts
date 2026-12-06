import { REPAS, MOMENTS } from "./constants";

export type PriseInput = { repas: string; moment: string; quantite: string; jours: number[] };
export type MedicamentInput = {
  nom: string;
  dosage: string | null;
  notes: string | null;
  couleur: string;
  prises: PriseInput[];
};

const texte = (v: unknown, max: number) =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;

export function lireMedicament(body: unknown): MedicamentInput | string {
  if (!body || typeof body !== "object") return "Requête invalide.";
  const b = body as Record<string, unknown>;
  const nom = texte(b.nom, 100);
  if (!nom) return "Le nom du médicament est obligatoire.";

  const vus = new Set<string>();
  const prises: PriseInput[] = [];
  for (const p of Array.isArray(b.prises) ? b.prises : []) {
    if (!p || typeof p !== "object") continue;
    const r = p as Record<string, unknown>;
    const repas = String(r.repas);
    if (!REPAS.some((x) => x.id === repas) || vus.has(repas)) continue;
    const moment = MOMENTS.find((m) => m.id === r.moment)?.id ?? "PENDANT";
    const jours = Array.from(
      new Set((Array.isArray(r.jours) ? r.jours : []).map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= 7))
    ).sort((a, c) => a - c);
    if (jours.length === 0) continue;
    vus.add(repas);
    prises.push({ repas, moment, quantite: texte(r.quantite, 40) ?? "1", jours });
  }
  if (prises.length === 0) return "Choisissez au moins un repas et un jour.";

  return {
    nom,
    dosage: texte(b.dosage, 60),
    notes: texte(b.notes, 500),
    couleur: texte(b.couleur, 9) ?? "#0E6F6B",
    prises,
  };
}

type PriseDb = { repas: string; moment: string; quantite: string; jours: string };
export function serialiserPrise<T extends PriseDb>(p: T) {
  return { ...p, jours: p.jours.split(",").filter(Boolean).map(Number) };
}
