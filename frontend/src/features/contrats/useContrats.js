import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api/client.js";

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

function invaliderDependances(queryClient) {
  queryClient.invalidateQueries({ queryKey: ["contrats"] });
  queryClient.invalidateQueries({ queryKey: ["logements"] });
  queryClient.invalidateQueries({ queryKey: ["logements-tous"] });
  queryClient.invalidateQueries({ queryKey: ["logements-recherche"] });
  queryClient.invalidateQueries({ queryKey: ["locataires"] });
  queryClient.invalidateQueries({ queryKey: ["locataires-tous"] });
  queryClient.invalidateQueries({ queryKey: ["tableau-de-bord"] });
  queryClient.invalidateQueries({ queryKey: ["retards"] });
}

export function useContrats(page = 1) {
  return useQuery({
    queryKey: ["contrats", page],
    queryFn: () => api.get(`/contrats/?page=${page}`),
  });
}

export function useOptionsContrats(actif = true) {
  const locatairesQuery = useQuery({
    queryKey: ["locataires-tous"],
    queryFn: () => chargerToutesLesPages("/locataires/"),
    enabled: actif,
  });

  const logementsQuery = useQuery({
    queryKey: ["logements-tous"],
    queryFn: () => chargerToutesLesPages("/logements/"),
    enabled: actif,
  });

  return {
    locataires: locatairesQuery.data || [],
    logements: logementsQuery.data || [],
    isLoading: locatairesQuery.isLoading || logementsQuery.isLoading,
  };
}

export function useCreerContrat() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (donnees) => api.post("/contrats/", donnees),
    onSuccess: () => invaliderDependances(queryClient),
  });
}

export function useModifierContrat() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, donnees }) => api.patch(`/contrats/${id}/`, donnees),
    onSuccess: () => invaliderDependances(queryClient),
  });
}

export function useTerminerContrat() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.post(`/contrats/${id}/terminer/`, {}),
    onSuccess: () => invaliderDependances(queryClient),
  });
}

export function useSupprimerContrat() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.delete(`/contrats/${id}/`),
    onSuccess: () => invaliderDependances(queryClient),
  });
}
