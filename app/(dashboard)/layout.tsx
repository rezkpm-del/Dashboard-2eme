import type React from "react"
import { Sidebar } from "@/components/sidebar"
import { AuthProvider } from "@/components/auth-provider"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <AuthProvider>
      <div className="flex h-screen">
        <Sidebar />
        <main className="flex-1 overflow-y-auto bg-background p-8">{children}</main>
      </div>
    </AuthProvider>
  )
}
