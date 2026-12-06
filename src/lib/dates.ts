export function formatDate(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const j = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${j}`;
}

export function ajouterJours(d: Date, n: number): Date {
  const c = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  c.setDate(c.getDate() + n);
  return c;
}

export function lundiDe(d: Date): Date {
  return ajouterJours(d, -((d.getDay() + 6) % 7));
}

export function parseDate(s: string): Date {
  const [y, m, j] = s.split("-").map(Number);
  return new Date(y, m - 1, j);
}

export function datesSemaine(debut: string): string[] {
  const base = parseDate(debut);
  return Array.from({ length: 7 }, (_, i) => formatDate(ajouterJours(base, i)));
}
