import { format } from "date-fns"
import { es } from "date-fns/locale"
import { Calendar, Users, UserCheck, Clock } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { useAppointments } from "@/hooks/useAppointments"
import { usePatients } from "@/hooks/usePatients"
import { useProfessionals } from "@/hooks/useProfessionals"
import { STATUS_LABELS, STATUS_COLORS, formatTime } from "@/lib/utils"

const today = format(new Date(), "yyyy-MM-dd")

export default function DashboardPage() {
  const { data: apptData, isLoading: apptLoading } = useAppointments({ date: today })
  const { data: patientsData, isLoading: patientsLoading } = usePatients()
  const { data: profsData, isLoading: profsLoading } = useProfessionals()

  const appointments = apptData?.results ?? []
  const pending = appointments.filter((a) => a.status === "pending").length
  const confirmed = appointments.filter((a) => a.status === "confirmed").length
  const upcoming = appointments
    .filter((a) => !["cancelled", "completed", "no_show"].includes(a.status))
    .slice(0, 5)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">
          {format(new Date(), "EEEE d 'de' MMMM yyyy", { locale: es })}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Calendar}
          label="Citas hoy"
          value={apptLoading ? null : appointments.length}
          color="text-blue-600"
          bg="bg-blue-50"
        />
        <StatCard
          icon={Clock}
          label="Pendientes"
          value={apptLoading ? null : pending}
          color="text-yellow-600"
          bg="bg-yellow-50"
        />
        <StatCard
          icon={Users}
          label="Pacientes"
          value={patientsLoading ? null : (patientsData?.count ?? 0)}
          color="text-green-600"
          bg="bg-green-50"
        />
        <StatCard
          icon={UserCheck}
          label="Profesionales"
          value={profsLoading ? null : (profsData?.results?.length ?? 0)}
          color="text-purple-600"
          bg="bg-purple-50"
        />
      </div>

      {/* Upcoming appointments */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Próximas citas de hoy</CardTitle>
        </CardHeader>
        <CardContent>
          {apptLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-14 w-full" />)}
            </div>
          ) : upcoming.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-6">No hay citas programadas para hoy</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {upcoming.map((appt) => (
                <div key={appt.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-16 text-sm font-medium text-blue-600">
                      {formatTime(appt.start_time)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        Cita #{appt.id}
                      </p>
                      <p className="text-xs text-gray-500">Prof. ID {appt.professional}</p>
                    </div>
                  </div>
                  <Badge variant={appt.status}>{STATUS_LABELS[appt.status]}</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, color, bg }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 ${bg} rounded-lg flex items-center justify-center`}>
            <Icon className={`w-5 h-5 ${color}`} />
          </div>
          <div>
            <p className="text-xs text-gray-500">{label}</p>
            {value === null ? (
              <Skeleton className="h-6 w-10 mt-0.5" />
            ) : (
              <p className="text-xl font-bold text-gray-900">{value}</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
