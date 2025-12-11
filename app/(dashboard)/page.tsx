"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Users, Briefcase, FileText, AlertCircle } from "lucide-react"
import { StatsCard } from "@/components/stats-card"

export default function DashboardPage() {
  const router = useRouter()
  const [stats, setStats] = useState({
    totalGestiones: 0,
    totalObras: 0,
    totalHabilitaciones: 0,
    gestionesPendientes: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  async function loadDashboardData() {
    try {
      const response = await fetch("/api/supabase-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "stats" }),
      })

      if (!response.ok) throw new Error("Failed to load data")

      const { euge, obras, habilitaciones } = await response.json()

      // Calculate statistics
      const totalGestiones = euge.length
      const totalObras = obras.length
      const totalHabilitaciones = habilitaciones.length
      const gestionesPendientes = euge.filter(
        (g) => g.estado_gestion === "X" || g.estado_gestion === "en tramite",
      ).length

      setStats({
        totalGestiones,
        totalObras,
        totalHabilitaciones,
        gestionesPendientes,
      })
    } catch (error) {
      console.error("[v0] Error loading dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <div className="mb-4 inline-block h-12 w-12 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
          <p className="text-muted-foreground text-sm">Cargando datos...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="absolute top-0 right-0 -z-10 h-96 w-96 rounded-full bg-gradient-to-br from-primary/10 to-accent/10 blur-3xl" />

      <div className="relative">
        <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
          Dashboard
        </h1>
        <p className="text-muted-foreground mt-2">Resumen general de gestiones y obras</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="animate-in slide-in-from-bottom duration-500" style={{ animationDelay: "0ms" }}>
          <StatsCard
            title="Total Gestiones"
            value={stats.totalGestiones}
            icon={FileText}
            description="Gestiones registradas"
            onClick={() => router.push("/gestiones")}
          />
        </div>
        <div className="animate-in slide-in-from-bottom duration-500" style={{ animationDelay: "100ms" }}>
          <StatsCard
            title="Total Obras"
            value={stats.totalObras}
            icon={Briefcase}
            description="Obras en sistema"
            onClick={() => router.push("/obras")}
          />
        </div>
        <div className="animate-in slide-in-from-bottom duration-500" style={{ animationDelay: "200ms" }}>
          <StatsCard
            title="Habilitaciones"
            value={stats.totalHabilitaciones}
            icon={Users}
            description="Vencimientos registrados"
            onClick={() => router.push("/habilitaciones")}
          />
        </div>
        <div className="animate-in slide-in-from-bottom duration-500" style={{ animationDelay: "300ms" }}>
          <StatsCard
            title="Pendientes"
            value={stats.gestionesPendientes}
            icon={AlertCircle}
            description="Gestiones en curso"
            onClick={() => router.push("/gestiones?filter=pendientes")}
          />
        </div>
      </div>
    </div>
  )
}
