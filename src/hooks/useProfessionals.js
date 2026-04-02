import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { professionalsApi } from "@/api/professionals"

export function useProfessionals(params) {
  return useQuery({
    queryKey: ["professionals", params],
    queryFn: () => professionalsApi.list(params),
    staleTime: 60_000,
  })
}

export function useCreateProfessional() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: professionalsApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["professionals"] }),
  })
}

export function useUpdateProfessional() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...data }) => professionalsApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["professionals"] }),
  })
}

export function useDeleteProfessional() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: professionalsApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["professionals"] }),
  })
}

export function useScheduleBlocks(params) {
  return useQuery({
    queryKey: ["schedule-blocks", params],
    queryFn: () => professionalsApi.scheduleBlocks.list(params),
    enabled: !!params?.professional && !!params?.location,
    staleTime: 30_000,
  })
}

export function useCreateScheduleBlock() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: professionalsApi.scheduleBlocks.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["schedule-blocks"] }),
  })
}

export function useDeleteScheduleBlock() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: professionalsApi.scheduleBlocks.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["schedule-blocks"] }),
  })
}
