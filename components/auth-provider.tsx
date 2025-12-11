"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { getAuthCookie } from "@/lib/auth"

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    if (pathname === "/login") {
      setIsChecking(false)
      return
    }

    console.log("[v0] AuthProvider: Checking authentication for path:", pathname)

    const checkAuth = () => {
      const user = getAuthCookie()
      console.log("[v0] AuthProvider: User from cookie:", user)

      // Redirect to login if not authenticated
      if (!user) {
        console.log("[v0] AuthProvider: No user found, redirecting to login")
        router.push("/login")
      } else {
        console.log("[v0] AuthProvider: User authenticated:", user.username)
      }

      setIsChecking(false)
    }

    setTimeout(checkAuth, 100)
  }, [pathname, router])

  if (isChecking && pathname !== "/login") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Cargando...</div>
      </div>
    )
  }

  return <>{children}</>
}
