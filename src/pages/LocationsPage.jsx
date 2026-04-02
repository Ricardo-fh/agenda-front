import { useState } from "react"
import { Plus, Pencil, Trash2, MapPin } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { useLocations, useCreateLocation, useUpdateLocation, useDeleteLocation } from "@/hooks/useLocations"

export default function LocationsPage() {
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  const { data, isLoading } = useLocations()
  const createLocation = useCreateLocation()
  const updateLocation = useUpdateLocation()
  const deleteLocation = useDeleteLocation()

  const locations = data?.results ?? []

  async function handleDelete(id) {
    if (!confirm("¿Eliminar esta sede?")) return
    try {
      await deleteLocation.mutateAsync(id)
      toast.success("Sede eliminada")
    } catch {
      toast.error("Error al eliminar")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Sedes</h1>
        <Button onClick={() => { setEditing(null); setOpen(true) }}>
          <Plus className="w-4 h-4" />
          Nueva Sede
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1,2].map(i => <Skeleton key={i} className="h-24 w-full" />)}</div>
      ) : locations.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-gray-500">
            No hay sedes registradas
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {locations.map((loc) => (
            <Card key={loc.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex gap-3">
                    <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{loc.name}</p>
                      <p className="text-sm text-gray-500">{loc.address}</p>
                      {loc.phone && <p className="text-sm text-gray-500">{loc.phone}</p>}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => { setEditing(loc); setOpen(true) }}>
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-red-500" onClick={() => handleDelete(loc.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <LocationFormDialog
        open={open}
        onClose={() => setOpen(false)}
        location={editing}
        onCreate={(d) => createLocation.mutateAsync(d)}
        onUpdate={(id, d) => updateLocation.mutateAsync({ id, ...d })}
      />
    </div>
  )
}

function LocationFormDialog({ open, onClose, location, onCreate, onUpdate }) {
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    const fd = new FormData(e.target)
    const data = Object.fromEntries(fd)
    try {
      if (location) { await onUpdate(location.id, data); toast.success("Sede actualizada") }
      else { await onCreate(data); toast.success("Sede creada") }
      onClose()
    } catch { toast.error("Error al guardar") }
    finally { setLoading(false) }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{location ? "Editar Sede" : "Nueva Sede"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Nombre *</Label>
            <Input name="name" defaultValue={location?.name} required />
          </div>
          <div className="space-y-1.5">
            <Label>Dirección *</Label>
            <Input name="address" defaultValue={location?.address} required />
          </div>
          <div className="space-y-1.5">
            <Label>Teléfono</Label>
            <Input name="phone" defaultValue={location?.phone} placeholder="+562XXXXXXXX" />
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
