import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { lireMedicament, serialiserPrise } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const liste = await prisma.medicament.findMany({ include: { prises: true }, orderBy: { nom: "asc" } });
  return NextResponse.json(liste.map((m) => ({ ...m, prises: m.prises.map(serialiserPrise) })));
}

export async function POST(req: Request) {
  const data = lireMedicament(await req.json().catch(() => null));
  if (typeof data === "string") return NextResponse.json({ error: data }, { status: 400 });
  const { prises, ...champs } = data;
  const m = await prisma.medicament.create({
    data: { ...champs, prises: { create: prises.map((p) => ({ ...p, jours: p.jours.join(",") })) } },
  });
  return NextResponse.json(m, { status: 201 });
}
