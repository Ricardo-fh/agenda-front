import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { patientsApi } from "@/api/patients"

export function usePatients(params) {
  return useQuery({
    queryKey: ["patients", params],
    queryFn: () => patientsApi.list(params),
    staleTime: 60_000,
  })
}

export function useCreatePatient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: patientsApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["patients"] }),
  })
}

export function useUpdatePatient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...data }) => patientsApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["patients"] }),
  })
}

export function useDeletePatient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: patientsApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["patients"] }),
  })
}
