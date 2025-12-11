"use client"

import { cn } from "@/lib/utils"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { LucideIcon } from "lucide-react"

interface StatsCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  description?: string
  trend?: {
    value: string
    positive: boolean
  }
  onClick?: () => void
}

export function StatsCard({ title, value, icon: Icon, description, trend, onClick }: StatsCardProps) {
  return (
    <Card
      className={cn(
        "relative overflow-hidden transition-all duration-300 group",
        onClick && "cursor-pointer hover:scale-105 hover:shadow-2xl hover:shadow-primary/20",
      )}
      onClick={onClick}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      <div className="absolute -top-24 -right-24 h-48 w-48 rounded-full bg-gradient-to-br from-primary/10 to-accent/10 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      <CardHeader className="relative flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-semibold text-foreground/80 group-hover:text-foreground transition-colors">
          {title}
        </CardTitle>
        <div className="relative">
          <div className="absolute inset-0 bg-primary/20 rounded-full blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <Icon className="relative h-5 w-5 text-primary/60 group-hover:text-primary group-hover:scale-110 transition-all duration-300" />
        </div>
      </CardHeader>
      <CardContent className="relative">
        <div className="text-3xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent group-hover:scale-105 transition-transform duration-300">
          {value}
        </div>
        {description && (
          <p className="text-xs text-muted-foreground mt-2 group-hover:text-foreground/70 transition-colors">
            {description}
          </p>
        )}
        {trend && (
          <p
            className={cn(
              "text-xs mt-2 font-medium flex items-center gap-1",
              trend.positive ? "text-green-600" : "text-red-600",
            )}
          >
            {trend.value}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
