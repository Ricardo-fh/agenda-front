import { useState } from "react"
import { format, addDays, subDays } from "date-fns"
import { es } from "date-fns/locale"
import { Plus, ChevronLeft, ChevronRight, Search, X } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { useAppointments, useCreateAppointment, useUpdateAppointment } from "@/hooks/useAppointments"
import { useLocations } from "@/hooks/useLocations"
import { useProfessionals } from "@/hooks/useProfessionals"
import { usePatients } from "@/hooks/usePatients"
import { useAvailability } from "@/hooks/useAvailability"
import { STATUS_LABELS, STATUS_COLORS, formatTime } from "@/lib/utils"

const STATUS_OPTIONS = [
  { value: "pending", label: "Pendiente" },
  { value: "confirmed", label: "Confirmada" },
  { value: "cancelled", label: "Cancelada" },
  { value: "completed", label: "Completada" },
  { value: "no_show", label: "No se presentó" },
]

export default function AppointmentsPage() {
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"))
  const [filterLocation, setFilterLocation] = useState("")
  const [filterProfessional, setFilterProfessional] = useState("")
  const [filterStatus, setFilterStatus] = useState("")
  const [openNew, setOpenNew] = useState(false)
  const [editingAppt, setEditingAppt] = useState(null)

  const params = {
    date,
    ...(filterLocation && { location: filterLocation }),
    ...(filterProfessional && { professional: filterProfessional }),
    ...(filterStatus && { status: filterStatus }),
  }

  const { data, isLoading } = useAppointments(params)
  const { data: locsData } = useLocations()
  const { data: profsData } = useProfessionals()
  const createAppt = useCreateAppointment()
  const updateAppt = useUpdateAppointment()

  const appointments = data?.results ?? []
  const locations = locsData?.results ?? []
  const professionals = profsData?.results ?? []

  function prevDay() { setDate(format(subDays(new Date(date), 1), "yyyy-MM-dd")) }
  function nextDay() { setDate(format(addDays(new Date(date), 1), "yyyy-MM-dd")) }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Agenda</h1>
        <Button onClick={() => setOpenNew(true)}>
          <Plus className="w-4 h-4" />
          Nueva Cita
        </Button>
      </div>

      {/* Date navigator */}
      <div className="flex items-center gap-3">
        <Button variant="outline" size="icon" onClick={prevDay}><ChevronLeft className="w-4 h-4" /></Button>
        <div className="flex-1 text-center">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <Button variant="outline" size="icon" onClick={nextDay}><ChevronRight className="w-4 h-4" /></Button>
      </div>

      <p className="text-sm font-medium text-gray-600 capitalize">
        {format(new Date(date + "T12:00:00"), "EEEE d 'de' MMMM", { locale: es })}
      </p>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <select
          className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={filterLocation}
          onChange={(e) => setFilterLocation(e.target.value)}
        >
          <option value="">Todas las sedes</option>
          {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
        <select
          className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={filterProfessional}
          onChange={(e) => setFilterProfessional(e.target.value)}
        >
          <option value="">Todos los profesionales</option>
          {professionals.map((p) => <option key={p.id} value={p.id}>{p.first_name} {p.last_name}</option>)}
        </select>
        <select
          className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="">Todos los estados</option>
          {STATUS_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        {(filterLocation || filterProfessional || filterStatus) && (
          <Button variant="ghost" size="sm" onClick={() => { setFilterLocation(""); setFilterProfessional(""); setFilterStatus("") }}>
            <X className="w-3.5 h-3.5 mr-1" />Limpiar
          </Button>
        )}
      </div>

      {/* Appointments list */}
      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-20 w-full" />)}</div>
      ) : appointments.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-gray-500">
            No hay citas para este día
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {appointments.map((appt) => (
            <AppointmentCard
              key={appt.id}
              appt={appt}
              professionals={professionals}
              locations={locations}
              onClick={() => setEditingAppt(appt)}
            />
          ))}
        </div>
      )}

      {/* New appointment dialog */}
      <NewAppointmentDialog
        open={openNew}
        onClose={() => setOpenNew(false)}
        defaultDate={date}
        onSubmit={async (data) => {
          await createAppt.mutateAsync(data)
          toast.success("Cita creada")
          setOpenNew(false)
        }}
      />

      {/* Edit status dialog */}
      {editingAppt && (
        <EditAppointmentDialog
          appt={editingAppt}
          onClose={() => setEditingAppt(null)}
          onSave={async ({ id, ...data }) => {
            await updateAppt.mutateAsync({ id, ...data })
            toast.success("Cita actualizada")
            setEditingAppt(null)
          }}
        />
      )}
    </div>
  )
}

function AppointmentCard({ appt, professionals, locations, onClick }) {
  const prof = professionals.find((p) => p.id === appt.professional)
  const loc = locations.find((l) => l.id === appt.location)

  return (
    <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={onClick}>
      <CardContent className="p-4 flex items-center gap-4">
        <div className="w-16 text-sm font-medium text-blue-600 flex-shrink-0">
          {formatTime(appt.start_time)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-gray-900 truncate">Paciente ID: {appt.patient}</p>
          <p className="text-sm text-gray-500">
            {prof ? `${prof.first_name} ${prof.last_name}` : `Prof. #${appt.professional}`}
            {loc ? ` · ${loc.name}` : ""}
          </p>
        </div>
        <Badge variant={appt.status}>{STATUS_LABELS[appt.status]}</Badge>
      </CardContent>
    </Card>
  )
}

function NewAppointmentDialog({ open, onClose, defaultDate, onSubmit }) {
  const [step, setStep] = useState(1)
  const [locationId, setLocationId] = useState("")
  const [professionalId, setProfessionalId] = useState("")
  const [date, setDate] = useState(defaultDate)
  const [slot, setSlot] = useState(null)
  const [patientId, setPatientId] = useState("")
  const [patientSearch, setPatientSearch] = useState("")
  const [notes, setNotes] = useState("")
  const [loading, setLoading] = useState(false)

  const { data: locsData } = useLocations()
  const { data: profsData } = useProfessionals()
  const { data: patientsData } = usePatients(patientSearch ? { search: patientSearch } : undefined)
  const { data: availData, isLoading: availLoading } = useAvailability({
    professionalId: step >= 4 ? professionalId : null,
    locationId: step >= 4 ? locationId : null,
    date: step >= 4 ? date : null,
  })

  const locations = locsData?.results ?? []
  const professionals = profsData?.results ?? []
  const patients = patientsData?.results ?? []
  const slots = availData?.available_slots ?? []

  function reset() {
    setStep(1); setLocationId(""); setProfessionalId(""); setDate(defaultDate)
    setSlot(null); setPatientId(""); setPatientSearch(""); setNotes("")
  }

  function handleClose() { reset(); onClose() }

  async function handleSubmit() {
    if (!slot || !patientId) return
    setLoading(true)
    try {
      await onSubmit({
        patient: parseInt(patientId),
        professional: parseInt(professionalId),
        location: parseInt(locationId),
        date,
        start_time: slot.start_time,
        end_time: slot.end_time,
        status: "pending",
        notes,
      })
      reset()
    } catch (err) {
      toast.error(err.response?.data?.non_field_errors?.[0] || "Error al crear cita")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Nueva Cita — Paso {step} de 5</DialogTitle>
        </DialogHeader>

        {/* Step 1: Location */}
        {step === 1 && (
          <div className="space-y-3">
            <Label>Seleccionar Sede</Label>
            <div className="grid gap-2">
              {locations.map((l) => (
                <button key={l.id} type="button"
                  className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-colors ${locationId == l.id ? "border-blue-600 bg-blue-50" : "border-gray-200 hover:border-gray-300"}`}
                  onClick={() => setLocationId(String(l.id))}
                >
                  <p className="font-medium">{l.name}</p>
                  <p className="text-sm text-gray-500">{l.address}</p>
                </button>
              ))}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={handleClose}>Cancelar</Button>
              <Button onClick={() => setStep(2)} disabled={!locationId}>Siguiente</Button>
            </DialogFooter>
          </div>
        )}

        {/* Step 2: Professional */}
        {step === 2 && (
          <div className="space-y-3">
            <Label>Seleccionar Profesional</Label>
            <div className="grid gap-2">
              {professionals.map((p) => (
                <button key={p.id} type="button"
                  className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-colors ${professionalId == p.id ? "border-blue-600 bg-blue-50" : "border-gray-200 hover:border-gray-300"}`}
                  onClick={() => setProfessionalId(String(p.id))}
                >
                  <p className="font-medium">{p.first_name} {p.last_name}</p>
                  {p.specialty && <p className="text-sm text-gray-500">{p.specialty}</p>}
                </button>
              ))}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setStep(1)}>Anterior</Button>
              <Button onClick={() => setStep(3)} disabled={!professionalId}>Siguiente</Button>
            </DialogFooter>
          </div>
        )}

        {/* Step 3: Date */}
        {step === 3 && (
          <div className="space-y-3">
            <Label>Seleccionar Fecha</Label>
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} min={format(new Date(), "yyyy-MM-dd")} />
            <DialogFooter>
              <Button variant="outline" onClick={() => setStep(2)}>Anterior</Button>
              <Button onClick={() => setStep(4)} disabled={!date}>Ver horarios</Button>
            </DialogFooter>
          </div>
        )}

        {/* Step 4: Availability */}
        {step === 4 && (
          <div className="space-y-3">
            <Label>Horarios disponibles</Label>
            {availLoading ? (
              <div className="grid grid-cols-3 gap-2">{[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-10" />)}</div>
            ) : slots.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">No hay horarios disponibles para esta fecha</p>
            ) : (
              <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto">
                {slots.map((s) => (
                  <button key={s.start_time} type="button"
                    className={`px-3 py-2 rounded-lg border-2 text-sm font-medium transition-colors ${slot?.start_time === s.start_time ? "border-blue-600 bg-blue-600 text-white" : "border-gray-200 hover:border-blue-300"}`}
                    onClick={() => setSlot(s)}
                  >
                    {s.start_time}
                  </button>
                ))}
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setStep(3)}>Anterior</Button>
              <Button onClick={() => setStep(5)} disabled={!slot}>Siguiente</Button>
            </DialogFooter>
          </div>
        )}

        {/* Step 5: Patient + confirm */}
        {step === 5 && (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>Buscar Paciente</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input placeholder="Nombre o teléfono..." className="pl-9"
                  value={patientSearch} onChange={(e) => { setPatientSearch(e.target.value); setPatientId("") }} />
              </div>
              {patientSearch && patients.length > 0 && !patientId && (
                <div className="border border-gray-200 rounded-md overflow-hidden">
                  {patients.slice(0, 5).map((p) => (
                    <button key={p.id} type="button"
                      className="w-full text-left px-3 py-2 hover:bg-blue-50 text-sm border-b border-gray-100 last:border-0"
                      onClick={() => { setPatientId(String(p.id)); setPatientSearch(`${p.first_name} ${p.last_name}`) }}
                    >
                      <span className="font-medium">{p.first_name} {p.last_name}</span>
                      <span className="text-gray-500 ml-2">{p.phone}</span>
                    </button>
                  ))}
                </div>
              )}
              {patientId && <p className="text-sm text-green-600">Paciente seleccionado</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Notas (opcional)</Label>
              <Textarea placeholder="Motivo de consulta, observaciones..." value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} />
            </div>
            <div className="bg-gray-50 rounded-lg p-3 text-sm space-y-1">
              <p><span className="text-gray-500">Fecha:</span> {date}</p>
              <p><span className="text-gray-500">Horario:</span> {slot?.start_time} – {slot?.end_time}</p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setStep(4)}>Anterior</Button>
              <Button onClick={handleSubmit} disabled={loading || !patientId}>
                {loading ? "Creando..." : "Confirmar Cita"}
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

function EditAppointmentDialog({ appt, onClose, onSave }) {
  const [status, setStatus] = useState(appt.status)
  const [notes, setNotes] = useState(appt.notes || "")
  const [loading, setLoading] = useState(false)

  async function handleSave() {
    setLoading(true)
    try { await onSave({ id: appt.id, status, notes }) }
    catch { toast.error("Error al actualizar") }
    finally { setLoading(false) }
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Actualizar Cita #{appt.id}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="bg-gray-50 rounded-lg p-3 text-sm space-y-1">
            <p><span className="text-gray-500">Fecha:</span> {appt.date}</p>
            <p><span className="text-gray-500">Horario:</span> {formatTime(appt.start_time)} – {formatTime(appt.end_time)}</p>
          </div>
          <div className="space-y-1.5">
            <Label>Estado</Label>
            <select
              className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="pending">Pendiente</option>
              <option value="confirmed">Confirmada</option>
              <option value="cancelled">Cancelada</option>
              <option value="completed">Completada</option>
              <option value="no_show">No se presentó</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label>Notas</Label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave} disabled={loading}>{loading ? "Guardando..." : "Guardar cambios"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
