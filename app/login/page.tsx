"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { setAuthCookie, getAuthCookie } from "@/lib/auth"
import { useToast } from "@/hooks/use-toast"
import Image from "next/image"
import { LogIn, User, Lock } from "lucide-react"

export default function LoginPage() {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        toast({
          title: "Error",
          description: data.error || "Credenciales inválidas",
          variant: "destructive",
        })
        return
      }

      setAuthCookie(data.user)
      await new Promise((resolve) => setTimeout(resolve, 200))

      const savedUser = getAuthCookie()
      if (!savedUser) {
        toast({
          title: "Error",
          description: "Error al guardar la sesión",
          variant: "destructive",
        })
        return
      }

      toast({
        title: "Bienvenido",
        description: `Has iniciado sesión como ${data.user.username}`,
      })

      window.location.href = "/"
    } catch (error) {
      console.error("Login error:", error)
      toast({
        title: "Error",
        description: "Error al iniciar sesión",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full flex">
      {/* Left side - Brand section with modern gradient */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#515170] via-[#5B4B8A] to-[#6B5B9A] p-12 flex-col justify-between relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />

        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-8">
            <div className="relative w-20 h-20 rounded-2xl overflow-hidden shadow-2xl ring-4 ring-white/10">
              <Image src="/logo-2eme.png" alt="2EME Logo" fill className="object-cover" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white tracking-tight">grupo2eme</h1>
              <p className="text-white/80 text-lg">Panel de Gestión</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 space-y-6">
          <h2 className="text-5xl font-bold text-white leading-tight">
            Gestión profesional
            <br />
            <span className="text-white/70">al alcance de tu mano</span>
          </h2>
          <p className="text-white/70 text-lg max-w-md">
            Administra tus gestiones, obras y habilitaciones de forma eficiente y organizada.
          </p>
        </div>

        <div className="relative z-10 flex gap-8 text-white/60 text-sm">
          <span>© 2025 grupo2eme</span>
        </div>
      </div>

      {/* Right side - Login form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md space-y-8">
          {/* Mobile logo */}
          <div className="lg:hidden flex flex-col items-center gap-4 mb-12">
            <div className="relative w-20 h-20 rounded-2xl overflow-hidden shadow-xl">
              <Image src="/logo-2eme.png" alt="2EME Logo" fill className="object-cover" />
            </div>
            <div className="text-center">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-[#515170] to-[#6B5B9A] bg-clip-text text-transparent">
                grupo2eme
              </h1>
              <p className="text-muted-foreground mt-1">Panel de Gestión</p>
            </div>
          </div>

          {/* Form header */}
          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Iniciar sesión</h2>
            <p className="text-muted-foreground">Ingresa tus credenciales para acceder al panel</p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username" className="text-base">
                  Usuario
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="username"
                    type="text"
                    placeholder="Ingresa tu usuario"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className="h-12 pl-10 text-base"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-base">
                  Contraseña
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="Ingresa tu contraseña"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="h-12 pl-10 text-base"
                  />
                </div>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-12 text-base bg-gradient-to-r from-[#515170] to-[#6B5B9A] hover:opacity-90 transition-all shadow-lg hover:shadow-xl"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Iniciando sesión...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <LogIn className="h-5 w-5" />
                  Iniciar sesión
                </span>
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
