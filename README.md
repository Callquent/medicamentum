<p align="center"><img src="public/logo.svg" width="96" alt="Logo Medicamentum"></p>

# Medicamentum

**Le planning de vos médicaments, repas par repas.**

## Fonctionnalités

- Planning sur sept jours.
- Cases à cocher pour chaque prise.
- Ajout, pause et suppression des médicaments. Cette application ne remplace pas un avis médical.

## Aperçu

*Captures réalisées avec des données de démonstration.*

### Planning de la semaine

![Planning de la semaine](docs/captures/accueil.png)

### Mes médicaments

![Mes médicaments](docs/captures/medicaments.png)

### Sur téléphone

<p align="center"><img src="docs/captures/mobile.png" width="300" alt="Medicamentum sur téléphone"></p>

## Démarrage

```bash
npm install
npm run dev
```

| Commande | Action |
| --- | --- |
| `npm run dev` | `prisma db push && next dev` |
| `npm run build` | `prisma generate && next build` |
| `npm run start` | `prisma db push && next start` |

## Documentation technique

Next.js 14 (App Router) + Prisma + SQLite.

```bash
npm install
npm run dev     # crée la base SQLite (prisma db push) puis lance http://localhost:3000
```

- `/` : planning de la semaine (lignes = repas, colonnes = lundi à dimanche), clic sur une prise pour la cocher
- `/medicaments` : ajout, modification, pause et suppression des médicaments
