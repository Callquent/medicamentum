# Mes médicaments

Next.js 14 (App Router) + Prisma + SQLite.

```bash
npm install
npm run dev     # crée la base SQLite (prisma db push) puis lance http://localhost:3000
```

- `/` : planning de la semaine (lignes = repas, colonnes = lundi à dimanche), clic sur une prise pour la cocher
- `/medicaments` : ajout, modification, pause et suppression des médicaments
