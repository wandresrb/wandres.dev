import { useMutation, useQueryClient } from "@tanstack/react-query";

function useRenombrar(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (nombre: string) => api.patch(`/usuario/${id}`, { nombre }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["usuario", id] });
      qc.invalidateQueries({ queryKey: ["usuarios"] });
    },
  });
}
