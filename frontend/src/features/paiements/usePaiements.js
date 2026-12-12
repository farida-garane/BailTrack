import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, getAccessToken } from "../../api/client.js";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

export const MOYENS_PAIEMENT = [
  { value: "orange_money", label: "Orange Money" },
  { value: "moov_money", label: "Moov Money" },
  { value: "wave", label: "Wave" },
  { value: "virement", label: "Virement" },
  { value: "especes", label: "Espèces" },
];

export const LABELS_MOYENS = Object.fromEntries(
  MOYENS_PAIEMENT.map((m) => [m.value, m.label])
);

async function chargerToutesLesPages(chemin) {
  const tous = [];
  let page = 1;
  while (true) {
    const res = await api.get(`${chemin}?page=${page}`);
    if (Array.isArray(res)) {
      tous.push(...res);
      break;
    }
    if (Array.isArray(res?.results)) {
      tous.push(...res.results);
    }
    if (!res?.next) break;
    page += 1;
  }
  return tous;
}

export function usePaiements(page = 1, filtres = {}) {
  const params = new URLSearchParams({ page: String(page) });
  if (filtres.locataire) params.set("locataire", String(filtres.locataire));
  if (filtres.contrat) params.set("contrat", String(filtres.contrat));

  return useQuery({
    queryKey: ["paiements", page, filtres.locataire || "", filtres.contrat || ""],
    queryFn: () => api.get(`/paiements/?${params.toString()}`),
  });
}

export function useContratsPourPaiement(actif = true) {
  return useQuery({
    queryKey: ["contrats", "tous"],
    queryFn: () => chargerToutesLesPages("/contrats/"),
    enabled: actif,
  });
}

export function useCreerPaiement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (donnees) => api.post("/paiements/", donnees),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["paiements"] });
      queryClient.invalidateQueries({ queryKey: ["locataires"] });
      queryClient.invalidateQueries({ queryKey: ["tableau-de-bord"] });
      queryClient.invalidateQueries({ queryKey: ["retards"] });
    },
  });
}

export async function telechargerRecuPdf(paiementId) {
  const token = getAccessToken();
  const reponse = await fetch(`${API_BASE}/recus/${paiementId}/`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  if (!reponse.ok) {
    throw new Error("Impossible de télécharger le reçu PDF.");
  }

  const blob = await reponse.blob();
  const url = URL.createObjectURL(blob);
  const lien = document.createElement("a");
  lien.href = url;
  lien.download = `recu-paiement-${paiementId}.pdf`;
  document.body.appendChild(lien);
  lien.click();
  lien.remove();
  URL.revokeObjectURL(url);
}
