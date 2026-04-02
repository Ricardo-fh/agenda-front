import { useState } from "react"
import { Search, Plus, Pencil, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { usePatients, useCreatePatient, useUpdatePatient, useDeletePatient } from "@/hooks/usePatients"
import { formatDate, formatPhone } from "@/lib/utils"
import { useDebounce } from "@/hooks/useDebounce"

export default function PatientsPage() {
  const [search, setSearch] = useState("")
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const debouncedSearch = useDebounce(search, 400)

  const { data, isLoading } = usePatients(debouncedSearch ? { search: debouncedSearch } : undefined)
  const createPatient = useCreatePatient()
  const updatePatient = useUpdatePatient()
  const deletePatient = useDeletePatient()

  const patients = data?.results ?? []

  function openCreate() { setEditing(null); setOpen(true) }
  function openEdit(p) { setEditing(p); setOpen(true) }

  async function handleDelete(id) {
    if (!confirm("¿Eliminar este paciente?")) return
    try {
      await deletePatient.mutateAsync(id)
      toast.success("Paciente eliminado")
    } catch {
      toast.error("Error al eliminar")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Pacientes</h1>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4" />
          Nuevo Paciente
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          placeholder="Buscar por nombre o teléfono..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* List */}
      {isLoading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <Skeleton key={i} className="h-20 w-full" />)}
        </div>
      ) : patients.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-gray-500">
            {search ? "No se encontraron pacientes" : "Aún no hay pacientes registrados"}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {patients.map((p) => (
            <Card key={p.id}>
              <CardContent className="p-4 flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900">{p.first_name} {p.last_name}</p>
                  <div className="flex flex-wrap gap-3 mt-1 text-sm text-gray-500">
                    <span>{formatPhone(p.phone)}</span>
                    {p.email && <span>{p.email}</span>}
                    {p.rut && <span>RUT: {p.rut}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(p)}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700" onClick={() => handleDelete(p.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <PatientFormDialog
        open={open}
        onClose={() => setOpen(false)}
        patient={editing}
        onCreate={(d) => createPatient.mutateAsync(d)}
        onUpdate={(id, d) => updatePatient.mutateAsync({ id, ...d })}
      />
    </div>
  )
}

function PatientFormDialog({ open, onClose, patient, onCreate, onUpdate }) {
  const [form, setForm] = useState({})
  const [loading, setLoading] = useState(false)

  // Reset form when dialog opens
  useState(() => {
    if (open) setForm(patient ?? {})
  })

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      if (patient) {
        await onUpdate(patient.id, form)
        toast.success("Paciente actualizado")
      } else {
        await onCreate(form)
        toast.success("Paciente creado")
      }
      onClose()
    } catch (err) {
      toast.error("Error al guardar: " + (err.response?.data?.detail || "intente nuevamente"))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{patient ? "Editar Paciente" : "Nuevo Paciente"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Nombre *</Label>
              <Input defaultValue={patient?.first_name} onChange={set("first_name")} required />
            </div>
            <div className="space-y-1.5">
              <Label>Apellido *</Label>
              <Input defaultValue={patient?.last_name} onChange={set("last_name")} required />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Teléfono * (ej: +56912345678)</Label>
            <Input defaultValue={patient?.phone} onChange={set("phone")} required placeholder="+56912345678" />
          </div>
          <div className="space-y-1.5">
            <Label>Correo electrónico</Label>
            <Input type="email" defaultValue={patient?.email} onChange={set("email")} />
          </div>
          <div className="space-y-1.5">
            <Label>RUT</Label>
            <Input defaultValue={patient?.rut} onChange={set("rut")} placeholder="12.345.678-9" />
          </div>
          <div className="space-y-1.5">
            <Label>Notas</Label>
            <Textarea defaultValue={patient?.notes} onChange={set("notes")} rows={2} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Guardando..." : "Guardar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
