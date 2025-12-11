"use client"

import { useEffect, useState } from "react"
import { DataTable } from "@/components/data-table"
import type { Euge } from "@/types/database"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, RefreshCw, Plus, Filter, Pencil } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { getAuthCookie, canAddGestiones, canEdit } from "@/lib/auth"
import { useSearchParams } from "next/navigation"

export default function GestionesPage() {
  const searchParams = useSearchParams()
  const [gestiones, setGestiones] = useState<Euge[]>([])
  const [filteredGestiones, setFilteredGestiones] = useState<Euge[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCliente, setSelectedCliente] = useState<string>("all")
  const [showPending, setShowPending] = useState(false)
  const [clientes, setClientes] = useState<string[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [newGestion, setNewGestion] = useState({
    cliente: "",
    sucursal: "",
    n_gl: "",
    gestion: "",
    expediente: "",
    estado_gestion: "",
  })
  const [user, setUser] = useState(getAuthCookie())
  const hasAddPermission = canAddGestiones(user)
  const hasEditPermission = canEdit(user)
  const [editingGestion, setEditingGestion] = useState<Euge | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)

  useEffect(() => {
    loadGestiones()
  }, [])

  useEffect(() => {
    const filterParam = searchParams.get("filter")
    if (filterParam === "pendientes") {
      setShowPending(true)
    }
  }, [searchParams])

  useEffect(() => {
    let filtered = gestiones

    if (showPending) {
      filtered = filtered.filter((g) => g.estado_gestion === "X" || g.estado_gestion === "en tramite")
    }

    if (selectedCliente !== "all") {
      filtered = filtered.filter((g) => g.cliente === selectedCliente)
    }

    if (searchTerm) {
      filtered = filtered.filter(
        (g) =>
          g.cliente?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          g.gestion?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          g.expediente?.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    setFilteredGestiones(filtered)
  }, [searchTerm, selectedCliente, gestiones, showPending])

  async function loadGestiones() {
    try {
      setLoading(true)
      const response = await fetch("/api/supabase-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "gestiones" }),
      })

      if (!response.ok) {
        throw new Error("Failed to fetch gestiones")
      }

      const data = await response.json()
      setGestiones(data || [])
      setFilteredGestiones(data || [])

      const uniqueClientes = Array.from(new Set(data.map((g: Euge) => g.cliente).filter(Boolean)))
      setClientes(uniqueClientes as string[])
    } catch (error) {
      console.error("[v0] Error loading gestiones:", error)
    } finally {
      setLoading(false)
    }
  }

  async function handleCreateGestion() {
    try {
      const response = await fetch("/api/supabase-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_gestion",
          data: newGestion,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to create gestion")
      }

      setIsDialogOpen(false)
      setNewGestion({
        cliente: "",
        sucursal: "",
        n_gl: "",
        gestion: "",
        expediente: "",
        estado_gestion: "",
      })
      await loadGestiones()
    } catch (error) {
      console.error("[v0] Error creating gestion:", error)
    }
  }

  async function handleEditGestion() {
    if (!editingGestion) return

    try {
      const response = await fetch("/api/supabase-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_gestion",
          data: { id: editingGestion.id_gestion, ...editingGestion },
        }),
      })

      if (!response.ok) throw new Error("Failed to update gestion")

      setIsEditDialogOpen(false)
      setEditingGestion(null)
      await loadGestiones()
    } catch (error) {
      console.error("[v0] Error updating gestion:", error)
    }
  }

  const columns = [
    { key: "id_gestion", label: "ID" },
    { key: "cliente", label: "Cliente" },
    { key: "sucursal", label: "Sucursal" },
    { key: "n_gl", label: "N° GL" },
    { key: "gestion", label: "Gestión" },
    { key: "expediente", label: "Expediente" },
    { key: "estado_gestion", label: "Estado" },
    ...(hasEditPermission
      ? [
          {
            key: "actions",
            label: "Acciones",
            render: (_: any, row: Euge) => (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setEditingGestion(row)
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
      <div className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-primary to-accent p-8 text-primary-foreground shadow-xl">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Gestiones</h1>
          <p className="mt-1 text-primary-foreground/80">
            Administra todas las gestiones del sistema
            {showPending && " - Mostrando solo pendientes"}
          </p>
        </div>
        <div className="flex gap-2">
          {showPending && (
            <Button
              onClick={() => setShowPending(false)}
              variant="secondary"
              className="h-12 gap-2 rounded-xl px-6 shadow-lg"
            >
              Mostrar Todos
            </Button>
          )}
          <Button onClick={loadGestiones} variant="secondary" size="icon" className="h-12 w-12 rounded-xl shadow-lg">
            <RefreshCw className="h-5 w-5" />
          </Button>
          {hasAddPermission && (
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="secondary" className="h-12 gap-2 rounded-xl px-6 shadow-lg">
                  <Plus className="h-5 w-5" />
                  Nueva Gestión
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Crear Nueva Gestión</DialogTitle>
                  <DialogDescription>Completa los datos de la nueva gestión</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="cliente">Cliente</Label>
                    <Input
                      id="cliente"
                      value={newGestion.cliente}
                      onChange={(e) => setNewGestion({ ...newGestion, cliente: e.target.value })}
                      placeholder="Nombre del cliente"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="sucursal">Sucursal</Label>
                    <Input
                      id="sucursal"
                      value={newGestion.sucursal}
                      onChange={(e) => setNewGestion({ ...newGestion, sucursal: e.target.value })}
                      placeholder="Sucursal"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="n_gl">N° GL</Label>
                    <Input
                      id="n_gl"
                      value={newGestion.n_gl}
                      onChange={(e) => setNewGestion({ ...newGestion, n_gl: e.target.value })}
                      placeholder="Número de gestión local"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="gestion">Gestión</Label>
                    <Input
                      id="gestion"
                      value={newGestion.gestion}
                      onChange={(e) => setNewGestion({ ...newGestion, gestion: e.target.value })}
                      placeholder="Descripción de la gestión"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="expediente">Expediente</Label>
                    <Input
                      id="expediente"
                      value={newGestion.expediente}
                      onChange={(e) => setNewGestion({ ...newGestion, expediente: e.target.value })}
                      placeholder="Número de expediente"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="estado_gestion">Estado</Label>
                    <Input
                      id="estado_gestion"
                      value={newGestion.estado_gestion}
                      onChange={(e) => setNewGestion({ ...newGestion, estado_gestion: e.target.value })}
                      placeholder="Estado de la gestión"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={handleCreateGestion}>Crear Gestión</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por cliente, gestión o expediente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-12 rounded-xl pl-12 shadow-sm"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-5 w-5 text-muted-foreground" />
          <Select value={selectedCliente} onValueChange={setSelectedCliente}>
            <SelectTrigger className="h-12 w-[200px] rounded-xl shadow-sm">
              <SelectValue placeholder="Filtrar por cliente" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los clientes</SelectItem>
              {clientes.map((cliente) => (
                <SelectItem key={cliente} value={cliente}>
                  {cliente}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {loading ? (
        <div className="flex h-96 items-center justify-center rounded-2xl border-2 border-dashed">
          <div className="text-center">
            <div className="mb-4 inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent" />
            <p className="text-lg font-medium text-muted-foreground">Cargando gestiones...</p>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border bg-card shadow-lg">
          <DataTable data={filteredGestiones} columns={columns} />
        </div>
      )}

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Editar Gestión</DialogTitle>
            <DialogDescription>Modifica los datos de la gestión</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-cliente">Cliente</Label>
              <Input
                id="edit-cliente"
                value={editingGestion?.cliente || ""}
                onChange={(e) =>
                  setEditingGestion(editingGestion ? { ...editingGestion, cliente: e.target.value } : null)
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-sucursal">Sucursal</Label>
              <Input
                id="edit-sucursal"
                value={editingGestion?.sucursal || ""}
                onChange={(e) =>
                  setEditingGestion(editingGestion ? { ...editingGestion, sucursal: e.target.value } : null)
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-n_gl">N° GL</Label>
              <Input
                id="edit-n_gl"
                value={editingGestion?.n_gl || ""}
                onChange={(e) => setEditingGestion(editingGestion ? { ...editingGestion, n_gl: e.target.value } : null)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-gestion">Gestión</Label>
              <Input
                id="edit-gestion"
                value={editingGestion?.gestion || ""}
                onChange={(e) =>
                  setEditingGestion(editingGestion ? { ...editingGestion, gestion: e.target.value } : null)
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-expediente">Expediente</Label>
              <Input
                id="edit-expediente"
                value={editingGestion?.expediente || ""}
                onChange={(e) =>
                  setEditingGestion(editingGestion ? { ...editingGestion, expediente: e.target.value } : null)
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-estado_gestion">Estado</Label>
              <Input
                id="edit-estado_gestion"
                value={editingGestion?.estado_gestion || ""}
                onChange={(e) =>
                  setEditingGestion(editingGestion ? { ...editingGestion, estado_gestion: e.target.value } : null)
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleEditGestion}>Guardar Cambios</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
