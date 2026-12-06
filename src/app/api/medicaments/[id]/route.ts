import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { lireMedicament } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const id = Number(params.id);
  const data = lireMedicament(await req.json().catch(() => null));
  if (typeof data === "string") return NextResponse.json({ error: data }, { status: 400 });
  if (!(await prisma.medicament.findUnique({ where: { id } }))) {
    return NextResponse.json({ error: "Introuvable." }, { status: 404 });
  }
  const { prises, ...champs } = data;
  await prisma.$transaction([
    prisma.medicament.update({ where: { id }, data: champs }),
    prisma.prise.deleteMany({ where: { medicamentId: id, repas: { notIn: prises.map((p) => p.repas) } } }),
    ...prises.map((p) => {
      const valeurs = { moment: p.moment, quantite: p.quantite, jours: p.jours.join(",") };
      return prisma.prise.upsert({
        where: { medicamentId_repas: { medicamentId: id, repas: p.repas } },
        update: valeurs,
        create: { medicamentId: id, repas: p.repas, ...valeurs },
      });
    }),
  ]);
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const body = await req.json().catch(() => null);
  if (typeof body?.actif !== "boolean") return NextResponse.json({ error: "actif requis." }, { status: 400 });
  await prisma.medicament.update({ where: { id: Number(params.id) }, data: { actif: body.actif } });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  await prisma.medicament.delete({ where: { id: Number(params.id) } });
  return NextResponse.json({ ok: true });
}
