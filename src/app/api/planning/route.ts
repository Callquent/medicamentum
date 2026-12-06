import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { datesSemaine } from "@/lib/dates";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const debut = new URL(req.url).searchParams.get("debut");
  if (!debut || !/^\d{4}-\d{2}-\d{2}$/.test(debut)) {
    return NextResponse.json({ error: "Paramètre debut invalide (AAAA-MM-JJ)." }, { status: 400 });
  }
  const dates = datesSemaine(debut);
  const prises = await prisma.prise.findMany({
    where: { medicament: { actif: true } },
    include: { medicament: true, validations: { where: { date: { in: dates } } } },
    orderBy: { medicament: { nom: "asc" } },
  });
  return NextResponse.json({
    dates,
    prises: prises.map((p) => ({
      id: p.id,
      repas: p.repas,
      moment: p.moment,
      quantite: p.quantite,
      jours: p.jours.split(",").filter(Boolean).map(Number),
      pris: p.validations.map((v) => v.date),
      medicament: { id: p.medicament.id, nom: p.medicament.nom, dosage: p.medicament.dosage, couleur: p.medicament.couleur },
    })),
  });
}
