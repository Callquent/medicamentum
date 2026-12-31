"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { REPAS, MOMENTS, JOURS_COURTS } from "@/lib/constants";
import { formatDate, lundiDe, ajouterJours, parseDate } from "@/lib/dates";
import { Icone } from "@/components/ui/Icons";

type PriseSemaine = {
  id: number;
  repas: string;
  moment: string;
  quantite: string;
  jours: number[];
  pris: string[];
  medicament: { id: number; nom: string; dosage: string | null; couleur: string };
};
type Planning = { dates: string[]; prises: PriseSemaine[] };
type Basculer = (p: PriseSemaine, date: string) => void;

const fmtLong = (s: string) => parseDate(s).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });

export default function PlanningPage() {
  const [debut, setDebut] = useState<Date>(() => lundiDe(new Date()));
  const [planning, setPlanning] = useState<Planning | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [vue, setVue] = useState<"semaine" | "jour">("semaine");
  const [jourSel, setJourSel] = useState<string | null>(null);
  const debutStr = formatDate(debut);

  // Sur petit écran, la vue « Jour » est plus confortable
  useEffect(() => {
    if (window.matchMedia("(max-width: 700px)").matches) setVue("jour");
  }, []);

  useEffect(() => {
    let annule = false;
    setPlanning(null);
    setErreur(null);
    fetch(`/api/planning?debut=${debutStr}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => !annule && setPlanning(d))
      .catch(() => !annule && setErreur("Impossible de charger le planning."));
    return () => {
      annule = true;
    };
  }, [debutStr]);

  function appliquer(priseId: number, date: string, pris: boolean) {
    setPlanning((cur) =>
      cur && {
        ...cur,
        prises: cur.prises.map((p) =>
          p.id !== priseId ? p : { ...p, pris: pris ? [...p.pris, date] : p.pris.filter((d) => d !== date) }
        ),
      }
    );
  }

  const basculer: Basculer = async (p, date) => {
    const nouveau = !p.pris.includes(date);
    appliquer(p.id, date, nouveau);
    const res = await fetch("/api/validations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ priseId: p.id, date, pris: nouveau }),
    }).catch(() => null);
    if (!res || !res.ok) {
      appliquer(p.id, date, !nouveau);
      setErreur("La prise n’a pas pu être enregistrée.");
    }
  };

  const aujourdhui = formatDate(new Date());
  let prevues = 0;
  let prises = 0;
  planning?.dates.forEach((date, i) =>
    planning.prises.forEach((p) => {
      if (p.jours.includes(i + 1)) {
        prevues++;
        if (p.pris.includes(date)) prises++;
      }
    })
  );
  const pct = prevues ? Math.round((prises / prevues) * 100) : 0;
  const jourDate = !planning ? "" : jourSel && planning.dates.includes(jourSel) ? jourSel : planning.dates.includes(aujourdhui) ? aujourdhui : planning.dates[0];

  return (
    <>
      <div className="barre-semaine">
        <div>
          <h1>{planning ? `Semaine du ${fmtLong(planning.dates[0])}` : "Planning de la semaine"}</h1>
          {planning && prevues > 0 && (
            <>
              <p className="discret">{prises} prise{prises > 1 ? "s" : ""} sur {prevues} cette semaine</p>
              <div className="progres" role="progressbar" aria-label="Prises de la semaine" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
                <div style={{ width: `${pct}%` }} />
              </div>
            </>
          )}
        </div>
        <div className="outils">
          <div className="segment" role="group" aria-label="Affichage">
            <button className={vue === "semaine" ? "segment-on" : ""} aria-pressed={vue === "semaine"} onClick={() => setVue("semaine")}>
              <Icone nom="grille" taille={16} />Semaine
            </button>
            <button className={vue === "jour" ? "segment-on" : ""} aria-pressed={vue === "jour"} onClick={() => setVue("jour")}>
              <Icone nom="liste" taille={16} />Jour
            </button>
          </div>
          <div className="actions">
            <button className="btn btn-icone" onClick={() => setDebut(ajouterJours(debut, -7))} aria-label="Semaine précédente"><Icone nom="gauche" /></button>
            <button className="btn" onClick={() => { setDebut(lundiDe(new Date())); setJourSel(null); }}>
              <Icone nom="aujourdhui" taille={16} />Aujourd’hui
            </button>
            <button className="btn btn-icone" onClick={() => setDebut(ajouterJours(debut, 7))} aria-label="Semaine suivante"><Icone nom="droite" /></button>
          </div>
        </div>
      </div>

      {erreur && <p className="erreur" role="alert">{erreur}</p>}
      {!planning && !erreur && <p className="discret">Chargement…</p>}

      {planning && planning.prises.length === 0 && (
        <div className="vide">
          <p>Aucun médicament planifié pour l’instant.</p>
          <Link href="/medicaments" className="btn btn-principal"><Icone nom="plus" taille={16} />Ajouter un médicament</Link>
        </div>
      )}

      {planning && planning.prises.length > 0 && vue === "semaine" && (
        <div className="defile">
          <div className="grille">
            <div />
            {planning.dates.map((date, i) => (
              <button key={date} className={`jour${date === aujourdhui ? " jour-actuel" : ""}`} onClick={() => { setJourSel(date); setVue("jour"); }} aria-label={`Voir ${fmtLong(date)}`}>
                <strong>{JOURS_COURTS[i]}</strong>
                <span>{parseDate(date).getDate()}</span>
              </button>
            ))}
            {REPAS.map((r) => (
              <Ligne key={r.id} repas={r} planning={planning} aujourdhui={aujourdhui} basculer={basculer} />
            ))}
          </div>
        </div>
      )}

      {planning && planning.prises.length > 0 && vue === "jour" && (
        <>
          <div className="onglets" role="tablist" aria-label="Jours de la semaine">
            {planning.dates.map((date, i) => (
              <button key={date} role="tab" aria-selected={date === jourDate} className={`onglet${date === aujourdhui ? " onglet-actuel" : ""}`} onClick={() => setJourSel(date)}>
                <strong>{JOURS_COURTS[i]}</strong>
                <span>{parseDate(date).getDate()}</span>
              </button>
            ))}
          </div>
          {REPAS.map((r) => {
            const idx = planning.dates.indexOf(jourDate);
            const items = planning.prises.filter((p) => p.repas === r.id && p.jours.includes(idx + 1));
            const restantes = items.filter((p) => !p.pris.includes(jourDate));
            return (
              <section key={r.id} className="bloc-jour" style={{ background: r.teinte }}>
                <header className="bloc-jour-tete">
                  <h2><span className="repas-icone"><Icone nom={r.icone} taille={22} /></span>{r.label}</h2>
                  {items.length > 0 && <span className="compte">{items.length - restantes.length}/{items.length}</span>}
                  {restantes.length > 0 && (
                    <button className="btn btn-petit" onClick={() => restantes.forEach((p) => basculer(p, jourDate))}>
                      <Icone nom="coche" taille={14} />Tout cocher
                    </button>
                  )}
                </header>
                {items.length === 0 ? (
                  <p className="discret">Rien de prévu</p>
                ) : (
                  <div className="pilules">
                    {items.map((p) => <Pilule key={p.id} p={p} date={jourDate} basculer={basculer} detail />)}
                  </div>
                )}
              </section>
            );
          })}
        </>
      )}
    </>
  );
}

function Pilule({ p, date, basculer, detail }: { p: PriseSemaine; date: string; basculer: Basculer; detail?: boolean }) {
  const fait = p.pris.includes(date);
  const moment = MOMENTS.find((m) => m.id === p.moment)?.label;
  return (
    <button
      className={`pilule${fait ? " pilule-prise" : ""}`}
      style={{ borderLeftColor: p.medicament.couleur }}
      aria-pressed={fait}
      onClick={() => basculer(p, date)}
      title={`${p.medicament.nom} — ${p.quantite}, ${moment}`}
    >
      <span className="coche" aria-hidden="true">{fait && <Icone nom="coche" taille={14} />}</span>
      <span className="pilule-texte">
        <strong>{p.medicament.nom}</strong>
        <small>{[p.medicament.dosage, p.quantite, detail ? moment : null].filter(Boolean).join(" · ")}</small>
      </span>
    </button>
  );
}

function Ligne({ repas, planning, aujourdhui, basculer }: { repas: (typeof REPAS)[number]; planning: Planning; aujourdhui: string; basculer: Basculer }) {
  return (
    <>
      <div className="repas" style={{ background: repas.teinte }}>
        <span className="repas-icone"><Icone nom={repas.icone} taille={20} /></span>
        <span>{repas.label}</span>
      </div>
      {planning.dates.map((date, i) => (
        <div key={date} className={`case${date === aujourdhui ? " case-actuelle" : ""}`} style={{ background: repas.teinte }}>
          {planning.prises
            .filter((p) => p.repas === repas.id && p.jours.includes(i + 1))
            .map((p) => <Pilule key={p.id} p={p} date={date} basculer={basculer} />)}
        </div>
      ))}
    </>
  );
}
