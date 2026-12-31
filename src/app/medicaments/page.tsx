"use client";

import { useCallback, useEffect, useState } from "react";
import { Icone } from "@/components/ui/Icons";
import { REPAS, MOMENTS, JOURS_COURTS, COULEURS } from "@/lib/constants";

type PriseDef = { repas: string; moment: string; quantite: string; jours: number[] };
type Medicament = { id: number; nom: string; dosage: string | null; notes: string | null; couleur: string; actif: boolean; prises: PriseDef[] };

type PriseForm = { actif: boolean; moment: string; quantite: string; jours: number[] };
type Form = { nom: string; dosage: string; notes: string; couleur: string; prises: Record<string, PriseForm> };

const TOUS = [1, 2, 3, 4, 5, 6, 7];

function formVide(m?: Medicament): Form {
  const prises: Record<string, PriseForm> = {};
  for (const r of REPAS) {
    const p = m?.prises.find((x) => x.repas === r.id);
    prises[r.id] = p
      ? { actif: true, moment: p.moment, quantite: p.quantite, jours: p.jours }
      : { actif: false, moment: "PENDANT", quantite: "1", jours: TOUS };
  }
  return { nom: m?.nom ?? "", dosage: m?.dosage ?? "", notes: m?.notes ?? "", couleur: m?.couleur ?? COULEURS[0], prises };
}

function resumeJours(j: number[]) {
  return j.length === 7 ? "tous les jours" : j.map((n) => JOURS_COURTS[n - 1]).join(", ");
}

export default function MedicamentsPage() {
  const [liste, setListe] = useState<Medicament[] | null>(null);
  const [edition, setEdition] = useState<Medicament | "nouveau" | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  const charger = useCallback(async () => {
    const r = await fetch("/api/medicaments");
    if (r.ok) setListe(await r.json());
    else setErreur("Impossible de charger les médicaments.");
  }, []);
  useEffect(() => {
    charger();
  }, [charger]);

  async function appeler(url: string, method: string, body?: unknown) {
    const r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
    if (!r.ok) {
      const d = await r.json().catch(() => null);
      setErreur(d?.error ?? "Une erreur est survenue.");
      return false;
    }
    setErreur(null);
    await charger();
    return true;
  }

  async function enregistrer(f: Form) {
    const body = {
      nom: f.nom,
      dosage: f.dosage,
      notes: f.notes,
      couleur: f.couleur,
      prises: REPAS.filter((r) => f.prises[r.id].actif).map((r) => ({ repas: r.id, ...f.prises[r.id] })),
    };
    const ok = edition === "nouveau" ? await appeler("/api/medicaments", "POST", body) : await appeler(`/api/medicaments/${(edition as Medicament).id}`, "PUT", body);
    if (ok) setEdition(null);
  }

  return (
    <>
      <div className="barre-semaine">
        <h1>Médicaments</h1>
        {!edition && <button className="btn btn-principal" onClick={() => setEdition("nouveau")}><Icone nom="plus" taille={16} />Ajouter un médicament</button>}
      </div>
      {erreur && <p className="erreur" role="alert">{erreur}</p>}

      {edition && <Formulaire key={edition === "nouveau" ? "n" : edition.id} initial={formVide(edition === "nouveau" ? undefined : edition)} onSave={enregistrer} onCancel={() => setEdition(null)} />}

      {!edition && liste?.length === 0 && <div className="vide"><p>Aucun médicament pour l’instant. Ajoutez le premier pour remplir le planning.</p></div>}

      {!edition && (
        <ul className="liste">
          {liste?.map((m) => (
            <li key={m.id} className={`carte${m.actif ? "" : " carte-pause"}`} style={{ borderLeftColor: m.couleur }}>
              <div className="carte-tete">
                <div>
                  <h2>{m.nom}{m.dosage && <span className="dosage"> {m.dosage}</span>}</h2>
                  {!m.actif && <p className="discret">En pause : absent du planning</p>}
                </div>
                <div className="actions">
                  <button className="btn" onClick={() => setEdition(m)}><Icone nom="crayon" taille={16} />Modifier</button>
                  <button className="btn" onClick={() => appeler(`/api/medicaments/${m.id}`, "PATCH", { actif: !m.actif })}><Icone nom={m.actif ? "pause" : "lecture"} taille={16} />{m.actif ? "Mettre en pause" : "Reprendre"}</button>
                  <button className="btn btn-danger" onClick={() => confirm(`Supprimer ${m.nom} et son historique ?`) && appeler(`/api/medicaments/${m.id}`, "DELETE")}><Icone nom="corbeille" taille={16} />Supprimer</button>
                </div>
              </div>
              <ul className="resume">
                {REPAS.map((r) => {
                  const p = m.prises.find((x) => x.repas === r.id);
                  return p && (
                    <li key={r.id}>
                      <span className="resume-repas"><Icone nom={r.icone} taille={16} />{r.label} :</span>{p.quantite}, {MOMENTS.find((x) => x.id === p.moment)?.label}, {resumeJours(p.jours)}
                    </li>
                  );
                })}
              </ul>
              {m.notes && <p className="discret">{m.notes}</p>}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Formulaire({ initial, onSave, onCancel }: { initial: Form; onSave: (f: Form) => void; onCancel: () => void }) {
  const [f, setF] = useState<Form>(initial);
  const majPrise = (id: string, patch: Partial<PriseForm>) => setF({ ...f, prises: { ...f.prises, [id]: { ...f.prises[id], ...patch } } });
  const valide = f.nom.trim() && REPAS.some((r) => f.prises[r.id].actif && f.prises[r.id].jours.length > 0);

  return (
    <div className="formulaire">
      <div className="champs">
        <label>Nom
          <input value={f.nom} onChange={(e) => setF({ ...f, nom: e.target.value })} placeholder="Ex. Paracétamol" autoFocus />
        </label>
        <label>Dosage
          <input value={f.dosage} onChange={(e) => setF({ ...f, dosage: e.target.value })} placeholder="Ex. 500 mg" />
        </label>
      </div>
      <label>Notes
        <input value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} placeholder="Ex. À prendre avec un grand verre d’eau" />
      </label>
      <div className="couleurs" role="radiogroup" aria-label="Couleur">
        {COULEURS.map((c) => (
          <button key={c} type="button" role="radio" aria-checked={f.couleur === c} aria-label={c} className={`pastille${f.couleur === c ? " pastille-choisie" : ""}`} style={{ background: c }} onClick={() => setF({ ...f, couleur: c })} />
        ))}
      </div>

      <h2>Quand le prendre ?</h2>
      {REPAS.map((r) => {
        const p = f.prises[r.id];
        return (
          <div key={r.id} className="bloc-repas" style={{ background: p.actif ? r.teinte : undefined }}>
            <label className="coche-repas">
              <input type="checkbox" checked={p.actif} onChange={(e) => majPrise(r.id, { actif: e.target.checked })} /><Icone nom={r.icone} taille={20} /> {r.label}
            </label>
            {p.actif && (
              <div className="detail-repas">
                <label>Quantité
                  <input value={p.quantite} onChange={(e) => majPrise(r.id, { quantite: e.target.value })} placeholder="1 comprimé" />
                </label>
                <label>Moment
                  <select value={p.moment} onChange={(e) => majPrise(r.id, { moment: e.target.value })}>
                    {MOMENTS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
                  </select>
                </label>
                <div>
                  <span className="etiquette">Jours</span>
                  <div className="jours-choix">
                    {JOURS_COURTS.map((j, i) => {
                      const on = p.jours.includes(i + 1);
                      return (
                        <button key={j} type="button" aria-pressed={on} className={`puce${on ? " puce-on" : ""}`} onClick={() => majPrise(r.id, { jours: on ? p.jours.filter((n) => n !== i + 1) : [...p.jours, i + 1] })}>{j}</button>
                      );
                    })}
                    <button type="button" className="lien" onClick={() => majPrise(r.id, { jours: TOUS })}>Tous les jours</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}

      <div className="actions">
        <button className="btn btn-principal" disabled={!valide} onClick={() => onSave(f)}><Icone nom="coche" taille={16} />Enregistrer</button>
        <button className="btn" onClick={onCancel}><Icone nom="croix" taille={16} />Annuler</button>
      </div>
    </div>
  );
}
