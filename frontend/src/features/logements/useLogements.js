import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api/client.js";

export function useLogements(page = 1) {
  return useQuery({
    queryKey: ["logements", page],
    queryFn: () => api.get(`/logements/?page=${page}`),
  });
}

export function useCreerLogement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (donnees) => api.post("/logements/", donnees),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["logements"] });
      queryClient.invalidateQueries({ queryKey: ["logements-recherche"] });
      queryClient.invalidateQueries({ queryKey: ["logements-tous"] });
      queryClient.invalidateQueries({ queryKey: ["tableau-de-bord"] });
    },
  });
}

export function useModifierLogement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, donnees }) => api.patch(`/logements/${id}/`, donnees),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["logements"] });
      queryClient.invalidateQueries({ queryKey: ["logements-recherche"] });
      queryClient.invalidateQueries({ queryKey: ["logements-tous"] });
      queryClient.invalidateQueries({ queryKey: ["contrats"] });
    },
  });
}

export function useSupprimerLogement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.delete(`/logements/${id}/`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["logements"] });
      queryClient.invalidateQueries({ queryKey: ["logements-recherche"] });
      queryClient.invalidateQueries({ queryKey: ["logements-tous"] });
      queryClient.invalidateQueries({ queryKey: ["tableau-de-bord"] });
    },
  });
}
