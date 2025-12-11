"use client"

import { useEffect, useState } from "react"
import { DataTable } from "@/components/data-table"
import type { Obras } from "@/types/database"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, RefreshCw, Plus, Pencil } from "lucide-react"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { getAuthCookie, canAddObras, canEdit } from "@/lib/auth"

export default function ObrasPage() {
  const [obras, setObras] = useState<Obras[]>([])
  const [filteredObras, setFilteredObras] = useState<Obras[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [estadoFilter, setEstadoFilter] = useState<string>("all")
  const [showDialog, setShowDialog] = useState(false)
  const [newObra, setNewObra] = useState<Partial<Obras>>({})
  const [user, setUser] = useState(getAuthCookie())
  const hasAddPermission = canAddObras(user)
  const hasEditPermission = canEdit(user)
  const [editingObra, setEditingObra] = useState<Obras | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)

  useEffect(() => {
    loadObras()
  }, [])

  useEffect(() => {
    let filtered = obras

    if (searchTerm) {
      filtered = filtered.filter(
        (o) =>
          o.expediente?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          o.estado?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          o.gestor?.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (estadoFilter !== "all") {
      filtered = filtered.filter((o) => o.estado === estadoFilter)
    }

    setFilteredObras(filtered)
  }, [searchTerm, estadoFilter, obras])

  async function loadObras() {
    try {
      setLoading(true)
      const response = await fetch("/api/supabase-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "obras" }),
      })

      if (!response.ok) {
        throw new Error("Failed to fetch obras")
      }

      const data = await response.json()
      setObras(data || [])
      setFilteredObras(data || [])
    } catch (error) {
      console.error("[v0] Error loading obras:", error)
    } finally {
      setLoading(false)
    }
  }

  async function handleCreateObra() {
    try {
      const response = await fetch("/api/supabase-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_obra",
          data: newObra,
        }),
      })

      if (!response.ok) throw new Error("Failed to create obra")

      await loadObras()
      setShowDialog(false)
      setNewObra({})
    } catch (error) {
      console.error("[v0] Error creating obra:", error)
    }
  }

  async function handleEditObra() {
    if (!editingObra) return

    try {
      const response = await fetch("/api/supabase-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_obra",
          data: { id: editingObra.id_usuario, ...editingObra },
        }),
      })

      if (!response.ok) throw new Error("Failed to update obra")

      setIsEditDialogOpen(false)
      setEditingObra(null)
      await loadObras()
    } catch (error) {
      console.error("[v0] Error updating obra:", error)
    }
  }

  const estados = Array.from(new Set(obras.map((o) => o.estado).filter(Boolean)))

  const columns = [
    { key: "id_usuario", label: "ID" },
    { key: "expediente", label: "Expediente" },
    { key: "estado", label: "Estado" },
    { key: "fecha_revision", label: "Fecha Revisión" },
    { key: "gestor", label: "Gestor" },
    { key: "pasos_a_seguir", label: "Pasos a Seguir" },
    { key: "observaciones", label: "Observaciones" },
    ...(hasEditPermission
      ? [
          {
            key: "actions",
            label: "Acciones",
            render: (_: any, row: Obras) => (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setEditingObra(row)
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
            Obras
          </h1>
          <p className="text-muted-foreground">Gestiona el estado de todas las obras</p>
        </div>
        <div className="flex gap-2">
          {hasAddPermission && (
            <Dialog open={showDialog} onOpenChange={setShowDialog}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-primary to-secondary">
                  <Plus className="mr-2 h-4 w-4" />
                  Nueva Obra
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Crear Nueva Obra</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="expediente">Expediente</Label>
                    <Input
                      id="expediente"
                      value={newObra.expediente || ""}
                      onChange={(e) => setNewObra({ ...newObra, expediente: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="estado">Estado</Label>
                    <Input
                      id="estado"
                      value={newObra.estado || ""}
                      onChange={(e) => setNewObra({ ...newObra, estado: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="fecha_revision">Fecha Revisión</Label>
                    <Input
                      id="fecha_revision"
                      type="date"
                      value={newObra.fecha_revision || ""}
                      onChange={(e) => setNewObra({ ...newObra, fecha_revision: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="gestor">Gestor</Label>
                    <Input
                      id="gestor"
                      value={newObra.gestor || ""}
                      onChange={(e) => setNewObra({ ...newObra, gestor: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="pasos_a_seguir">Pasos a Seguir</Label>
                    <Input
                      id="pasos_a_seguir"
                      value={newObra.pasos_a_seguir || ""}
                      onChange={(e) => setNewObra({ ...newObra, pasos_a_seguir: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="observaciones">Observaciones</Label>
                    <Input
                      id="observaciones"
                      value={newObra.observaciones || ""}
                      onChange={(e) => setNewObra({ ...newObra, observaciones: e.target.value })}
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setShowDialog(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={handleCreateObra} className="bg-gradient-to-r from-primary to-secondary">
                    Crear Obra
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
          <Button onClick={loadObras} variant="outline" size="icon">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por expediente, estado o gestor..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={estadoFilter} onValueChange={setEstadoFilter}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filtrar por estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los estados</SelectItem>
            {estados.map((estado) => (
              <SelectItem key={estado} value={estado || ""}>
                {estado}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="text-center">
            <div className="mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent" />
            <p className="text-muted-foreground">Cargando obras...</p>
          </div>
        </div>
      ) : (
        <DataTable data={filteredObras} columns={columns} />
      )}

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Editar Obra</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-expediente">Expediente</Label>
              <Input
                id="edit-expediente"
                value={editingObra?.expediente || ""}
                onChange={(e) => setEditingObra(editingObra ? { ...editingObra, expediente: e.target.value } : null)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-estado">Estado</Label>
              <Input
                id="edit-estado"
                value={editingObra?.estado || ""}
                onChange={(e) => setEditingObra(editingObra ? { ...editingObra, estado: e.target.value } : null)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-fecha_revision">Fecha Revisión</Label>
              <Input
                id="edit-fecha_revision"
                type="date"
                value={editingObra?.fecha_revision || ""}
                onChange={(e) =>
                  setEditingObra(editingObra ? { ...editingObra, fecha_revision: e.target.value } : null)
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-gestor">Gestor</Label>
              <Input
                id="edit-gestor"
                value={editingObra?.gestor || ""}
                onChange={(e) => setEditingObra(editingObra ? { ...editingObra, gestor: e.target.value } : null)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-pasos_a_seguir">Pasos a Seguir</Label>
              <Input
                id="edit-pasos_a_seguir"
                value={editingObra?.pasos_a_seguir || ""}
                onChange={(e) =>
                  setEditingObra(editingObra ? { ...editingObra, pasos_a_seguir: e.target.value } : null)
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-observaciones">Observaciones</Label>
              <Input
                id="edit-observaciones"
                value={editingObra?.observaciones || ""}
                onChange={(e) => setEditingObra(editingObra ? { ...editingObra, observaciones: e.target.value } : null)}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleEditObra} className="bg-gradient-to-r from-primary to-secondary">
              Guardar Cambios
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
