import { useQuery } from "@tanstack/react-query"
import { appointmentsApi } from "@/api/appointments"

export function useAvailability({ professionalId, locationId, date }) {
  return useQuery({
    queryKey: ["availability", professionalId, locationId, date],
    queryFn: () =>
      appointmentsApi.availability({
        professional_id: professionalId,
        location_id: locationId,
        date,
      }),
    enabled: !!professionalId && !!locationId && !!date,
    staleTime: 30_000,
  })
}
