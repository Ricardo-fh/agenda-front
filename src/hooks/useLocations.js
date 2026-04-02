import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { locationsApi } from "@/api/locations"

export function useLocations() {
  return useQuery({
    queryKey: ["locations"],
    queryFn: () => locationsApi.list(),
    staleTime: 5 * 60_000,
  })
}

export function useCreateLocation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: locationsApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["locations"] }),
  })
}

export function useUpdateLocation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...data }) => locationsApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["locations"] }),
  })
}

export function useDeleteLocation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: locationsApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["locations"] }),
  })
}
