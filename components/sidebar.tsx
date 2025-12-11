"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { LayoutDashboard, FileText, Briefcase, Calendar, Users, LogOut } from "lucide-react"
import { cn } from "@/lib/utils"
import Image from "next/image"
import { useEffect, useState } from "react"
import { getAuthCookie, clearAuthCookie, isAdmin, type User } from "@/lib/auth"
import { Button } from "@/components/ui/button"

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Gestiones", href: "/gestiones", icon: FileText },
  { name: "Obras", href: "/obras", icon: Briefcase },
  { name: "Habilitaciones", href: "/habilitaciones", icon: Calendar },
]

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const currentUser = getAuthCookie()
    setUser(currentUser)
  }, [])

  const handleLogout = () => {
    clearAuthCookie()
    router.push("/login")
  }

  return (
    <div className="flex h-screen w-64 flex-col bg-sidebar shadow-2xl border-r border-sidebar-border/50">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-accent/5 pointer-events-none" />

      <div className="relative flex h-24 items-center gap-3 border-b border-sidebar-border/50 px-6 backdrop-blur">
        <div className="relative h-16 w-16 flex-shrink-0">
          <Image src="/images/image.png" alt="2EME Logo" fill className="object-contain" />
        </div>
        <div>
          <span className="block text-xl font-bold text-sidebar-foreground bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            grupo2eme
          </span>
          <span className="block text-xs text-sidebar-foreground/60">Panel de Gestión</span>
        </div>
      </div>

      <nav className="relative flex-1 space-y-1 px-3 py-6">
        {navigation.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-medium transition-all duration-300 overflow-hidden",
                isActive
                  ? "bg-gradient-to-r from-primary/20 to-accent/20 text-sidebar-accent-foreground shadow-lg ring-1 ring-primary/30"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/80 hover:text-sidebar-foreground hover:shadow-md",
              )}
            >
              {!isActive && (
                <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-accent/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              )}
              {isActive && (
                <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 animate-pulse" />
              )}
              <item.icon
                className={cn(
                  "relative z-10 h-5 w-5 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3",
                  isActive && "scale-110 drop-shadow-[0_0_8px_rgba(139,92,246,0.5)]",
                )}
              />
              <span className="relative z-10">{item.name}</span>
            </Link>
          )
        })}

        {user && isAdmin(user) && (
          <Link
            href="/usuarios"
            className={cn(
              "group relative flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-medium transition-all duration-300 overflow-hidden",
              pathname === "/usuarios"
                ? "bg-gradient-to-r from-primary/20 to-accent/20 text-sidebar-accent-foreground shadow-lg ring-1 ring-primary/30"
                : "text-sidebar-foreground/70 hover:bg-sidebar-accent/80 hover:text-sidebar-foreground hover:shadow-md",
            )}
          >
            {pathname !== "/usuarios" && (
              <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-accent/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            )}
            {pathname === "/usuarios" && (
              <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 animate-pulse" />
            )}
            <Users
              className={cn(
                "relative z-10 h-5 w-5 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3",
                pathname === "/usuarios" && "scale-110 drop-shadow-[0_0_8px_rgba(139,92,246,0.5)]",
              )}
            />
            <span className="relative z-10">Usuarios</span>
          </Link>
        )}
      </nav>

      {user && (
        <div className="relative border-t border-sidebar-border/50 p-4 space-y-3 backdrop-blur">
          <div className="px-2 py-2 rounded-lg bg-sidebar-accent/30 backdrop-blur-sm ring-1 ring-primary/10">
            <p className="text-sm font-semibold text-sidebar-foreground">{user.username}</p>
            <p className="text-xs text-sidebar-foreground/50">{isAdmin(user) ? "Administrador" : "Usuario"}</p>
          </div>
          <Button
            onClick={handleLogout}
            variant="ghost"
            className="w-full justify-start text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/60 transition-all duration-300 hover:shadow-md"
          >
            <LogOut className="h-4 w-4 mr-3" />
            Cerrar Sesión
          </Button>
        </div>
      )}
    </div>
  )
}
