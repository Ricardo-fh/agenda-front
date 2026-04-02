import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { appointmentsApi } from "@/api/appointments"

export function useAppointments(params) {
  return useQuery({
    queryKey: ["appointments", params],
    queryFn: () => appointmentsApi.list(params),
    staleTime: 30_000,
  })
}

export function useAppointment(id) {
  return useQuery({
    queryKey: ["appointments", id],
    queryFn: () => appointmentsApi.get(id),
    enabled: !!id,
  })
}

export function useCreateAppointment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: appointmentsApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["appointments"] }),
  })
}

export function useUpdateAppointment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...data }) => appointmentsApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["appointments"] }),
  })
}

export function useDeleteAppointment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: appointmentsApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["appointments"] }),
  })
}
