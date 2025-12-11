"use client"

import { useEffect, useState } from "react"
import { DataTable } from "@/components/data-table"
import type { VtoHabilitaciones } from "@/types/database"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, RefreshCw, Plus, Pencil } from "lucide-react"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { getAuthCookie, canAddHabilitaciones, canEdit } from "@/lib/auth"

export default function HabilitacionesPage() {
  const [habilitaciones, setHabilitaciones] = useState<VtoHabilitaciones[]>([])
  const [filteredHabilitaciones, setFilteredHabilitaciones] = useState<VtoHabilitaciones[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [sucursalFilter, setSucursalFilter] = useState<string>("all")
  const [showDialog, setShowDialog] = useState(false)
  const [newHabilitacion, setNewHabilitacion] = useState<Partial<VtoHabilitaciones>>({})
  const [user, setUser] = useState(getAuthCookie())
  const hasAddPermission = canAddHabilitaciones(user)
  const hasEditPermission = canEdit(user)
  const [editingHabilitacion, setEditingHabilitacion] = useState<VtoHabilitaciones | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)

  useEffect(() => {
    loadHabilitaciones()
  }, [])

  useEffect(() => {
    let filtered = habilitaciones

    if (searchTerm) {
      filtered = filtered.filter(
        (h) =>
          h.suc?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          h.habilitacion?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          h.n_expediente?.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (sucursalFilter !== "all") {
      filtered = filtered.filter((h) => h.suc === sucursalFilter)
    }

    setFilteredHabilitaciones(filtered)
  }, [searchTerm, sucursalFilter, habilitaciones])

  async function loadHabilitaciones() {
    try {
      setLoading(true)
      const response = await fetch("/api/supabase-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "habilitaciones" }),
      })

      if (!response.ok) {
        throw new Error("Failed to fetch habilitaciones")
      }

      const data = await response.json()
      setHabilitaciones(data || [])
      setFilteredHabilitaciones(data || [])
    } catch (error) {
      console.error("[v0] Error loading habilitaciones:", error)
    } finally {
      setLoading(false)
    }
  }

  async function handleCreateHabilitacion() {
    try {
      const response = await fetch("/api/supabase-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_habilitacion",
          data: newHabilitacion,
        }),
      })

      if (!response.ok) throw new Error("Failed to create habilitacion")

      await loadHabilitaciones()
      setShowDialog(false)
      setNewHabilitacion({})
    } catch (error) {
      console.error("[v0] Error creating habilitacion:", error)
    }
  }

  async function handleEditHabilitacion() {
    if (!editingHabilitacion) return

    try {
      const response = await fetch("/api/supabase-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_habilitacion",
          data: { id: editingHabilitacion.id_usuario, ...editingHabilitacion },
        }),
      })

      if (!response.ok) throw new Error("Failed to update habilitacion")

      setIsEditDialogOpen(false)
      setEditingHabilitacion(null)
      await loadHabilitaciones()
    } catch (error) {
      console.error("[v0] Error updating habilitacion:", error)
    }
  }

  const sucursales = Array.from(new Set(habilitaciones.map((h) => h.suc).filter(Boolean)))

  const columns = [
    { key: "id_usuario", label: "ID" },
    { key: "suc", label: "Sucursal" },
    { key: "habilitacion", label: "Habilitación" },
    { key: "n_expediente", label: "N° Expediente" },
    { key: "vto", label: "Vencimiento" },
    { key: "comentarios", label: "Comentarios" },
    ...(hasEditPermission
      ? [
          {
            key: "actions",
            label: "Acciones",
            render: (_: any, row: VtoHabilitaciones) => (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setEditingHabilitacion(row)
                  setIsEditDialogOpen(true)
                }}
              >
                <Pencil className="h-4 w-4" />
              </Button>
            ),
          },
        ]
      : []),
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-3xl font-bold tracking-tight text-transparent">
            Habilitaciones
          </h1>
          <p className="text-muted-foreground">Vencimientos de habilitaciones comerciales</p>
        </div>
        <div className="flex gap-2">
          {hasAddPermission && (
            <Dialog open={showDialog} onOpenChange={setShowDialog}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-primary to-secondary">
                  <Plus className="mr-2 h-4 w-4" />
                  Nueva Habilitación
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Crear Nueva Habilitación</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="suc">Sucursal</Label>
                    <Input
                      id="suc"
                      value={newHabilitacion.suc || ""}
                      onChange={(e) => setNewHabilitacion({ ...newHabilitacion, suc: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="habilitacion">Habilitación</Label>
                    <Input
                      id="habilitacion"
                      value={newHabilitacion.habilitacion || ""}
                      onChange={(e) => setNewHabilitacion({ ...newHabilitacion, habilitacion: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="n_expediente">N° Expediente</Label>
                    <Input
                      id="n_expediente"
                      value={newHabilitacion.n_expediente || ""}
                      onChange={(e) => setNewHabilitacion({ ...newHabilitacion, n_expediente: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="vto">Vencimiento</Label>
                    <Input
                      id="vto"
                      type="date"
                      value={newHabilitacion.vto || ""}
                      onChange={(e) => setNewHabilitacion({ ...newHabilitacion, vto: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="comentarios">Comentarios</Label>
                    <Input
                      id="comentarios"
                      value={newHabilitacion.comentarios || ""}
                      onChange={(e) => setNewHabilitacion({ ...newHabilitacion, comentarios: e.target.value })}
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setShowDialog(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={handleCreateHabilitacion} className="bg-gradient-to-r from-primary to-secondary">
                    Crear Habilitación
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
          <Button onClick={loadHabilitaciones} variant="outline" size="icon">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por sucursal, habilitación o expediente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={sucursalFilter} onValueChange={setSucursalFilter}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filtrar por sucursal" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las sucursales</SelectItem>
            {sucursales.map((suc) => (
              <SelectItem key={suc} value={suc || ""}>
                {suc}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="text-center">
            <div className="mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent" />
            <p className="text-muted-foreground">Cargando habilitaciones...</p>
          </div>
        </div>
      ) : (
        <DataTable data={filteredHabilitaciones} columns={columns} />
      )}

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Editar Habilitación</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-suc">Sucursal</Label>
              <Input
                id="edit-suc"
                value={editingHabilitacion?.suc || ""}
                onChange={(e) =>
                  setEditingHabilitacion(editingHabilitacion ? { ...editingHabilitacion, suc: e.target.value } : null)
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-habilitacion">Habilitación</Label>
              <Input
                id="edit-habilitacion"
                value={editingHabilitacion?.habilitacion || ""}
                onChange={(e) =>
                  setEditingHabilitacion(
                    editingHabilitacion ? { ...editingHabilitacion, habilitacion: e.target.value } : null,
                  )
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-n_expediente">N° Expediente</Label>
              <Input
                id="edit-n_expediente"
                value={editingHabilitacion?.n_expediente || ""}
                onChange={(e) =>
                  setEditingHabilitacion(
                    editingHabilitacion ? { ...editingHabilitacion, n_expediente: e.target.value } : null,
                  )
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-vto">Vencimiento</Label>
              <Input
                id="edit-vto"
                type="date"
                value={editingHabilitacion?.vto || ""}
                onChange={(e) =>
                  setEditingHabilitacion(editingHabilitacion ? { ...editingHabilitacion, vto: e.target.value } : null)
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-comentarios">Comentarios</Label>
              <Input
                id="edit-comentarios"
                value={editingHabilitacion?.comentarios || ""}
                onChange={(e) =>
                  setEditingHabilitacion(
                    editingHabilitacion ? { ...editingHabilitacion, comentarios: e.target.value } : null,
                  )
                }
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleEditHabilitacion} className="bg-gradient-to-r from-primary to-secondary">
              Guardar Cambios
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
