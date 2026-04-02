import { useState } from "react"
import { Plus, Pencil, Trash2, UserCheck, ChevronDown, ChevronUp } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useProfessionals, useCreateProfessional, useUpdateProfessional, useDeleteProfessional, useScheduleBlocks, useCreateScheduleBlock, useDeleteScheduleBlock } from "@/hooks/useProfessionals"
import { useLocations } from "@/hooks/useLocations"
import { DAY_NAMES } from "@/lib/utils"

export default function ProfessionalsPage() {
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [expandedId, setExpandedId] = useState(null)

  const { data, isLoading } = useProfessionals()
  const createProf = useCreateProfessional()
  const updateProf = useUpdateProfessional()
  const deleteProf = useDeleteProfessional()

  const professionals = data?.results ?? []

  async function handleDelete(id) {
    if (!confirm("¿Eliminar este profesional?")) return
    try { await deleteProf.mutateAsync(id); toast.success("Profesional eliminado") }
    catch { toast.error("Error al eliminar") }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Profesionales</h1>
        <Button onClick={() => { setEditing(null); setOpen(true) }}>
          <Plus className="w-4 h-4" />
          Nuevo Profesional
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-20 w-full" />)}</div>
      ) : professionals.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-gray-500">No hay profesionales registrados</CardContent></Card>
      ) : (
        <div className="space-y-3">
          {professionals.map((prof) => (
            <Card key={prof.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
                      <UserCheck className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{prof.first_name} {prof.last_name}</p>
                      {prof.specialty && <p className="text-sm text-gray-500">{prof.specialty}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="sm" onClick={() => setExpandedId(expandedId === prof.id ? null : prof.id)}>
                      Horarios
                      {expandedId === prof.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => { setEditing(prof); setOpen(true) }}>
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-red-500" onClick={() => handleDelete(prof.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                {expandedId === prof.id && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <ScheduleBlockManager professionalId={prof.id} />
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ProfessionalFormDialog
        open={open}
        onClose={() => setOpen(false)}
        professional={editing}
        onCreate={(d) => createProf.mutateAsync(d)}
        onUpdate={(id, d) => updateProf.mutateAsync({ id, ...d })}
      />
    </div>
  )
}

function ScheduleBlockManager({ professionalId }) {
  const { data: locsData } = useLocations()
  const locations = locsData?.results ?? []
  const [locationId, setLocationId] = useState("")

  const { data: blocksData, isLoading } = useScheduleBlocks(
    locationId ? { professional: professionalId, location: locationId } : null
  )
  const createBlock = useCreateScheduleBlock()
  const deleteBlock = useDeleteScheduleBlock()

  const [form, setForm] = useState({ day_of_week: "", start_time: "", end_time: "" })

  async function handleAdd(e) {
    e.preventDefault()
    try {
      await createBlock.mutateAsync({
        professional: professionalId,
        location: parseInt(locationId),
        day_of_week: parseInt(form.day_of_week),
        start_time: form.start_time,
        end_time: form.end_time,
      })
      toast.success("Bloque agregado")
      setForm({ day_of_week: "", start_time: "", end_time: "" })
    } catch (err) {
      toast.error(err.response?.data?.non_field_errors?.[0] || "Error al agregar bloque")
    }
  }

  const blocks = blocksData?.results ?? []

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Label className="flex-shrink-0">Sede:</Label>
        <select
          className="flex h-9 rounded-md border border-gray-300 bg-white px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={locationId}
          onChange={(e) => setLocationId(e.target.value)}
        >
          <option value="">Seleccionar sede...</option>
          {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
      </div>

      {locationId && (
        <>
          {isLoading ? <Skeleton className="h-10 w-full" /> : blocks.length === 0 ? (
            <p className="text-sm text-gray-500">No hay bloques en esta sede</p>
          ) : (
            <div className="space-y-2">
              {blocks.map((b) => (
                <div key={b.id} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
                  <span className="text-sm">
                    <span className="font-medium">{DAY_NAMES[b.day_of_week]}</span>
                    {" "}{b.start_time.slice(0,5)} – {b.end_time.slice(0,5)}
                  </span>
                  <Button variant="ghost" size="icon" className="text-red-500 h-7 w-7"
                    onClick={() => deleteBlock.mutateAsync(b.id).then(() => toast.success("Bloque eliminado"))}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleAdd} className="flex flex-wrap gap-2 items-end pt-2 border-t border-gray-100">
            <div>
              <Label className="text-xs">Día</Label>
              <select
                className="flex h-9 rounded-md border border-gray-300 bg-white px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.day_of_week}
                onChange={(e) => setForm(f => ({ ...f, day_of_week: e.target.value }))}
                required
              >
                <option value="">Día...</option>
                {DAY_NAMES.map((d, i) => <option key={i} value={i}>{d}</option>)}
              </select>
            </div>
            <div>
              <Label className="text-xs">Inicio</Label>
              <Input type="time" className="h-9 w-32" value={form.start_time}
                onChange={(e) => setForm(f => ({ ...f, start_time: e.target.value }))} required />
            </div>
            <div>
              <Label className="text-xs">Fin</Label>
              <Input type="time" className="h-9 w-32" value={form.end_time}
                onChange={(e) => setForm(f => ({ ...f, end_time: e.target.value }))} required />
            </div>
            <Button type="submit" size="sm" variant="outline">
              <Plus className="w-3.5 h-3.5" />
              Agregar
            </Button>
          </form>
        </>
      )}
    </div>
  )
}

function ProfessionalFormDialog({ open, onClose, professional, onCreate, onUpdate }) {
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    const fd = new FormData(e.target)
    const data = Object.fromEntries(fd)
    try {
      if (professional) { await onUpdate(professional.id, data); toast.success("Profesional actualizado") }
      else { await onCreate(data); toast.success("Profesional creado") }
      onClose()
    } catch { toast.error("Error al guardar") }
    finally { setLoading(false) }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{professional ? "Editar Profesional" : "Nuevo Profesional"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Nombre *</Label>
              <Input name="first_name" defaultValue={professional?.first_name} required />
            </div>
            <div className="space-y-1.5">
              <Label>Apellido *</Label>
              <Input name="last_name" defaultValue={professional?.last_name} required />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Especialidad</Label>
            <Input name="specialty" defaultValue={professional?.specialty} placeholder="Ej: Odontología" />
          </div>
          <div className="space-y-1.5">
            <Label>Teléfono</Label>
            <Input name="phone" defaultValue={professional?.phone} />
          </div>
          <div className="space-y-1.5">
            <Label>Correo</Label>
            <Input name="email" type="email" defaultValue={professional?.email} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit" disabled={loading}>{loading ? "Guardando..." : "Guardar"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
