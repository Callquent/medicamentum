import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  const priseId = Number(b?.priseId);
  if (!Number.isInteger(priseId) || typeof b?.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(b.date) || typeof b?.pris !== "boolean") {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
  if (b.pris) {
    await prisma.validation.upsert({
      where: { priseId_date: { priseId, date: b.date } },
      update: {},
      create: { priseId, date: b.date },
    });
  } else {
    await prisma.validation.deleteMany({ where: { priseId, date: b.date } });
  }
  return NextResponse.json({ ok: true });
}
