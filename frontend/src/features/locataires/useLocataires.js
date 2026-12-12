import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api/client.js";

export function useLocataires(page = 1) {
  return useQuery({
    queryKey: ["locataires", page],
    queryFn: () => api.get(`/locataires/?page=${page}`),
  });
}

export function useCreerLocataire() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (donnees) => api.post("/locataires/", donnees),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["locataires"] });
      queryClient.invalidateQueries({ queryKey: ["tableau-de-bord"] });
    },
  });
}

export function useModifierLocataire() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, donnees }) => api.patch(`/locataires/${id}/`, donnees),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["locataires"] });
    },
  });
}

export function useSupprimerLocataire() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.delete(`/locataires/${id}/`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["locataires"] });
      queryClient.invalidateQueries({ queryKey: ["tableau-de-bord"] });
    },
  });
}
