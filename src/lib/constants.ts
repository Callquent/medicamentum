export const REPAS = [
  { id: "PETIT_DEJEUNER", label: "Petit-déjeuner", icone: "cafe", teinte: "#FDEFD0" },
  { id: "DEJEUNER", label: "Déjeuner", icone: "couverts", teinte: "#DDEEFB" },
  { id: "DINER", label: "Dîner", icone: "couchant", teinte: "#E6E3F8" },
  { id: "COUCHER", label: "Coucher", icone: "lune", teinte: "#D9E4EE" },
] as const;

export const MOMENTS = [
  { id: "AVANT", label: "avant le repas" },
  { id: "PENDANT", label: "pendant le repas" },
  { id: "APRES", label: "après le repas" },
] as const;

export const JOURS_COURTS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
export const COULEURS = ["#0E6F6B", "#2F6FDE", "#8A4FD6", "#D9534F", "#E08A1E", "#4C9A2A", "#C2478B", "#5B6B7A"];
