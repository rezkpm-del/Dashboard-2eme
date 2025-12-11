"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { DataTable } from "@/components/data-table"
import { Plus } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getSupabaseBrowserClient } from "@/lib/supabase-client"
import type { Cliente, Gestion, GestionWithCliente } from "@/types/database"
import { useToast } from "@/hooks/use-toast"

export default function GestionPage() {
  const [gestion, setGestion] = useState<GestionWithCliente[]>([])
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingGestion, setEditingGestion] = useState<Gestion | null>(null)
  const { toast } = useToast()

  const [formData, setFormData] = useState({
    ref_cliente: "",
    tipo: "Consultoría",
    descripcion: "",
    monto: "",
  })

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    const supabase = getSupabaseBrowserClient()

    const [gestionRes, clientesRes] = await Promise.all([
      supabase.from("gestion").select("*, clientes(nombre, email)").order("created_at", { ascending: false }),
      supabase.from("clientes").select("*").order("nombre"),
    ])

    if (gestionRes.data) setGestion(gestionRes.data)
    if (clientesRes.data) setClientes(clientesRes.data)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const supabase = getSupabaseBrowserClient()

    const dataToSubmit = {
      ...formData,
      monto: Number.parseFloat(formData.monto),
    }

    if (editingGestion) {
      const { error } = await supabase.from("gestion").update(dataToSubmit).eq("id", editingGestion.id)

      if (error) {
        toast({
          title: "Error",
          description: "No se pudo actualizar la gestión",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Éxito",
          description: "Gestión actualizada correctamente",
        })
        loadData()
        closeDialog()
      }
    } else {
      const { error } = await supabase.from("gestion").insert([dataToSubmit])

      if (error) {
        toast({
          title: "Error",
          description: "No se pudo crear la gestión",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Éxito",
          description: "Gestión creada correctamente",
        })
        loadData()
        closeDialog()
      }
    }
  }

  async function handleDelete(item: Gestion) {
    if (!confirm("¿Estás seguro de eliminar esta gestión?")) return

    const supabase = getSupabaseBrowserClient()
    const { error } = await supabase.from("gestion").delete().eq("id", item.id)

    if (error) {
      toast({
        title: "Error",
        description: "No se pudo eliminar la gestión",
        variant: "destructive",
      })
    } else {
      toast({
        title: "Éxito",
        description: "Gestión eliminada correctamente",
      })
      loadData()
    }
  }

  function handleEdit(item: Gestion) {
    setEditingGestion(item)
    setFormData({
      ref_cliente: item.ref_cliente,
      tipo: item.tipo,
      descripcion: item.descripcion,
      monto: item.monto.toString(),
    })
    setIsDialogOpen(true)
  }

  function closeDialog() {
    setIsDialogOpen(false)
    setEditingGestion(null)
    setFormData({
      ref_cliente: "",
      tipo: "Consultoría",
      descripcion: "",
      monto: "",
    })
  }

  const columns = [
    {
      key: "clientes",
      label: "Cliente",
      render: (value: any) => value?.nombre || "N/A",
    },
    { key: "tipo", label: "Tipo" },
    { key: "descripcion", label: "Descripción" },
    {
      key: "monto",
      label: "Monto",
      render: (value: number) => `$${value.toLocaleString("es-ES", { minimumFractionDigits: 2 })}`,
    },
    {
      key: "fecha",
      label: "Fecha",
      render: (value: string) => new Date(value).toLocaleDateString("es-ES"),
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestión</h1>
          <p className="text-muted-foreground">Administra tus gestiones y servicios</p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Agregar Gestión
        </Button>
      </div>

      <DataTable
        data={gestion}
        columns={columns}
        filterKey="tipo"
        onEdit={handleEdit}
        onDelete={handleDelete}
        filterOptions={[
          { value: "Consultoría", label: "Consultoría" },
          { value: "Servicio", label: "Servicio" },
          { value: "Producto", label: "Producto" },
          { value: "Soporte", label: "Soporte" },
        ]}
        filterColumn="tipo"
      />

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingGestion ? "Editar Gestión" : "Nueva Gestión"}</DialogTitle>
            <DialogDescription>
              {editingGestion
                ? "Actualiza la información de la gestión"
                : "Completa los datos para agregar una nueva gestión"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cliente">Cliente</Label>
              <Select
                value={formData.ref_cliente}
                onValueChange={(value) => setFormData({ ...formData, ref_cliente: value })}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona un cliente" />
                </SelectTrigger>
                <SelectContent>
                  {clientes.map((cliente) => (
                    <SelectItem key={cliente.id} value={cliente.id}>
                      {cliente.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="tipo">Tipo</Label>
              <Select value={formData.tipo} onValueChange={(value) => setFormData({ ...formData, tipo: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Consultoría">Consultoría</SelectItem>
                  <SelectItem value="Servicio">Servicio</SelectItem>
                  <SelectItem value="Producto">Producto</SelectItem>
                  <SelectItem value="Soporte">Soporte</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="descripcion">Descripción</Label>
              <Textarea
                id="descripcion"
                value={formData.descripcion}
                onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="monto">Monto</Label>
              <Input
                id="monto"
                type="number"
                step="0.01"
                value={formData.monto}
                onChange={(e) => setFormData({ ...formData, monto: e.target.value })}
                required
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={closeDialog}>
                Cancelar
              </Button>
              <Button type="submit">{editingGestion ? "Actualizar" : "Crear"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
