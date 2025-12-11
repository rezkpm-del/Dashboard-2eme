// Authentication utilities
export interface User {
  id: number
  username: string
  role: "admin" | "full" | "gestiones" | "obras" | "habilitaciones"
  permissions: {
    canAddGestiones: boolean
    canAddObras: boolean
    canAddHabilitaciones: boolean
  }
}

export function setAuthCookie(user: User) {
  if (typeof document !== "undefined") {
    const userJson = JSON.stringify(user)
    const encodedUser = encodeURIComponent(userJson)
    document.cookie = `auth_user=${encodedUser}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`
    console.log("[v0] Cookie set:", document.cookie)
  }
}

export function getAuthCookie(): User | null {
  if (typeof document === "undefined") return null

  const cookies = document.cookie.split(";")
  const authCookie = cookies.find((c) => c.trim().startsWith("auth_user="))

  if (!authCookie) return null

  try {
    const value = authCookie.split("=")[1]
    return JSON.parse(decodeURIComponent(value))
  } catch {
    return null
  }
}

export function clearAuthCookie() {
  if (typeof document !== "undefined") {
    document.cookie = "auth_user=; path=/; max-age=0"
  }
}

export function isAdmin(user: User | null): boolean {
  return user?.role === "admin"
}

export function canEdit(user: User | null): boolean {
  return user?.role === "admin" || user?.role === "full"
}

export function canAddGestiones(user: User | null): boolean {
  return user?.permissions.canAddGestiones ?? false
}

export function canAddObras(user: User | null): boolean {
  return user?.permissions.canAddObras ?? false
}

export function canAddHabilitaciones(user: User | null): boolean {
  return user?.permissions.canAddHabilitaciones ?? false
}
