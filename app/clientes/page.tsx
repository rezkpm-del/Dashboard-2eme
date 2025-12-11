"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { DataTable } from "@/components/data-table"
import { Plus } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getSupabaseBrowserClient } from "@/lib/supabase-client"
import type { Cliente } from "@/types/database"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"

export default function ClientesPage() {
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingCliente, setEditingCliente] = useState<Cliente | null>(null)
  const { toast } = useToast()

  const [formData, setFormData] = useState({
    nombre: "",
    email: "",
    estado: "Activo",
  })

  useEffect(() => {
    loadClientes()
  }, [])

  async function loadClientes() {
    const supabase = getSupabaseBrowserClient()
    const { data, error } = await supabase.from("clientes").select("*").order("created_at", { ascending: false })

    if (error) {
      toast({
        title: "Error",
        description: "No se pudieron cargar los clientes",
        variant: "destructive",
      })
    } else if (data) {
      setClientes(data)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const supabase = getSupabaseBrowserClient()

    if (editingCliente) {
      const { error } = await supabase.from("clientes").update(formData).eq("id", editingCliente.id)

      if (error) {
        toast({
          title: "Error",
          description: "No se pudo actualizar el cliente",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Éxito",
          description: "Cliente actualizado correctamente",
        })
        loadClientes()
        closeDialog()
      }
    } else {
      const { error } = await supabase.from("clientes").insert([formData])

      if (error) {
        toast({
          title: "Error",
          description: "No se pudo crear el cliente",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Éxito",
          description: "Cliente creado correctamente",
        })
        loadClientes()
        closeDialog()
      }
    }
  }

  async function handleDelete(cliente: Cliente) {
    if (!confirm("¿Estás seguro de eliminar este cliente?")) return

    const supabase = getSupabaseBrowserClient()
    const { error } = await supabase.from("clientes").delete().eq("id", cliente.id)

    if (error) {
      toast({
        title: "Error",
        description: "No se pudo eliminar el cliente",
        variant: "destructive",
      })
    } else {
      toast({
        title: "Éxito",
        description: "Cliente eliminado correctamente",
      })
      loadClientes()
    }
  }

  function handleEdit(cliente: Cliente) {
    setEditingCliente(cliente)
    setFormData({
      nombre: cliente.nombre,
      email: cliente.email,
      estado: cliente.estado,
    })
    setIsDialogOpen(true)
  }

  function closeDialog() {
    setIsDialogOpen(false)
    setEditingCliente(null)
    setFormData({
      nombre: "",
      email: "",
      estado: "Activo",
    })
  }

  const columns = [
    { key: "nombre", label: "Nombre" },
    { key: "email", label: "Email" },
    {
      key: "estado",
      label: "Estado",
      render: (value: string) => {
        const variant = value === "Activo" ? "default" : value === "Inactivo" ? "secondary" : "outline"
        return <Badge variant={variant}>{value}</Badge>
      },
    },
    {
      key: "fecha_alta",
      label: "Fecha Alta",
      render: (value: string) => new Date(value).toLocaleDateString("es-ES"),
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Clientes</h1>
          <p className="text-muted-foreground">Gestiona tu base de clientes</p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Agregar Cliente
        </Button>
      </div>

      <DataTable
        data={clientes}
        columns={columns}
        filterKey="nombre"
        onEdit={handleEdit}
        onDelete={handleDelete}
        filterOptions={[
          { value: "Activo", label: "Activo" },
          { value: "Inactivo", label: "Inactivo" },
          { value: "Pendiente", label: "Pendiente" },
        ]}
        filterColumn="estado"
      />

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingCliente ? "Editar Cliente" : "Nuevo Cliente"}</DialogTitle>
            <DialogDescription>
              {editingCliente
                ? "Actualiza la información del cliente"
                : "Completa los datos para agregar un nuevo cliente"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="nombre">Nombre</Label>
              <Input
                id="nombre"
                value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="estado">Estado</Label>
              <Select value={formData.estado} onValueChange={(value) => setFormData({ ...formData, estado: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Activo">Activo</SelectItem>
                  <SelectItem value="Inactivo">Inactivo</SelectItem>
                  <SelectItem value="Pendiente">Pendiente</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={closeDialog}>
                Cancelar
              </Button>
              <Button type="submit">{editingCliente ? "Actualizar" : "Crear"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
