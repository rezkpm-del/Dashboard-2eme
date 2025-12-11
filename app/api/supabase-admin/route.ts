import { createClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"

console.log("[v0] Supabase URL:", process.env.NEXT_PUBLIC_SUPABASE_URL)
console.log("[v0] Service Role Key exists:", !!process.env.SUPABASE_SERVICE_ROLE_KEY)
console.log("[v0] Service Role Key length:", process.env.SUPABASE_SERVICE_ROLE_KEY?.length)

const supabaseAdmin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const table = searchParams.get("table")
  const page = Number.parseInt(searchParams.get("page") || "1")
  const search = searchParams.get("search") || ""
  const pageSize = 20

  console.log("[v0] GET request for table:", table)

  if (!table) {
    return NextResponse.json({ error: "Table parameter required" }, { status: 400 })
  }

  try {
    let query = supabaseAdmin.from(table).select("*", { count: "exact" })

    // Apply search if provided
    if (search && table === "euge") {
      query = query.or(
        `cliente.ilike.%${search}%,gestion.ilike.%${search}%,expediente.ilike.%${search}%,responsable_cliente.ilike.%${search}%`,
      )
    } else if (search && table === "obras") {
      query = query.or(`expediente.ilike.%${search}%,estado.ilike.%${search}%,gestor.ilike.%${search}%`)
    } else if (search && table === "vto_habilitaciones") {
      query = query.or(`suc.ilike.%${search}%,habilitacion.ilike.%${search}%`)
    }

    // Pagination
    const from = (page - 1) * pageSize
    const to = from + pageSize - 1
    query = query.range(from, to)

    const { data, error, count } = await query

    if (error) {
      console.error("[v0] Supabase query error:", error)
      throw error
    }

    console.log("[v0] Query successful, count:", count)

    return NextResponse.json({
      data,
      count,
      page,
      pageSize,
      totalPages: Math.ceil((count || 0) / pageSize),
    })
  } catch (error: any) {
    console.error("[v0] API Error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { action, table, data } = body

    console.log("[v0] POST request, action:", action)

    if (action === "stats") {
      const [eugeResult, obrasResult, habilitacionesResult] = await Promise.all([
        supabaseAdmin.from("euge").select("*", { count: "exact", head: false }),
        supabaseAdmin.from("obras").select("*", { count: "exact", head: false }),
        supabaseAdmin.from("vto_habilitaciones").select("*", { count: "exact", head: false }),
      ])

      console.log(
        "[v0] Stats loaded - euge:",
        eugeResult.data?.length,
        "obras:",
        obrasResult.data?.length,
        "habilitaciones:",
        habilitacionesResult.data?.length,
      )

      return NextResponse.json({
        euge: eugeResult.data || [],
        obras: obrasResult.data || [],
        habilitaciones: habilitacionesResult.data || [],
      })
    }

    if (action === "gestiones") {
      const { data, error } = await supabaseAdmin.from("euge").select("*").order("id_gestion", { ascending: false })

      if (error) {
        console.error("[v0] Error fetching gestiones:", error)
        throw error
      }

      console.log("[v0] Gestiones loaded:", data?.length)
      return NextResponse.json(data || [])
    }

    if (action === "obras") {
      const { data, error } = await supabaseAdmin.from("obras").select("*").order("expediente", { ascending: false })

      if (error) {
        console.error("[v0] Error fetching obras:", error)
        throw error
      }

      console.log("[v0] Obras loaded:", data?.length)
      return NextResponse.json(data || [])
    }

    if (action === "habilitaciones") {
      const { data, error } = await supabaseAdmin
        .from("vto_habilitaciones")
        .select("*")
        .order("suc", { ascending: false })

      if (error) {
        console.error("[v0] Error fetching habilitaciones:", error)
        throw error
      }

      console.log("[v0] Habilitaciones loaded:", data?.length)
      return NextResponse.json(data || [])
    }

    if (action === "create_gestion") {
      const { data: newData, error } = await supabaseAdmin.from("euge").insert([data]).select()

      if (error) {
        console.error("[v0] Error creating gestion:", error)
        throw error
      }

      console.log("[v0] Gestion created:", newData)
      return NextResponse.json(newData)
    }

    if (action === "create_obra") {
      const { data: newData, error } = await supabaseAdmin.from("obras").insert([data]).select()

      if (error) {
        console.error("[v0] Error creating obra:", error)
        throw error
      }

      console.log("[v0] Obra created:", newData)
      return NextResponse.json(newData)
    }

    if (action === "create_habilitacion") {
      const { data: newData, error } = await supabaseAdmin.from("vto_habilitaciones").insert([data]).select()

      if (error) {
        console.error("[v0] Error creating habilitacion:", error)
        throw error
      }

      console.log("[v0] Habilitacion created:", newData)
      return NextResponse.json(newData)
    }

    if (action === "update_gestion") {
      const { id, ...updateData } = data
      const { data: updatedData, error } = await supabaseAdmin
        .from("euge")
        .update(updateData)
        .eq("id_gestion", id)
        .select()

      if (error) {
        console.error("[v0] Error updating gestion:", error)
        throw error
      }

      console.log("[v0] Gestion updated:", updatedData)
      return NextResponse.json(updatedData)
    }

    if (action === "update_obra") {
      const { id, ...updateData } = data
      const { data: updatedData, error } = await supabaseAdmin
        .from("obras")
        .update(updateData)
        .eq("id_usuario", id)
        .select()

      if (error) {
        console.error("[v0] Error updating obra:", error)
        throw error
      }

      console.log("[v0] Obra updated:", updatedData)
      return NextResponse.json(updatedData)
    }

    if (action === "update_habilitacion") {
      const { id, ...updateData } = data
      const { data: updatedData, error } = await supabaseAdmin
        .from("vto_habilitaciones")
        .update(updateData)
        .eq("id_usuario", id)
        .select()

      if (error) {
        console.error("[v0] Error updating habilitacion:", error)
        throw error
      }

      console.log("[v0] Habilitacion updated:", updatedData)
      return NextResponse.json(updatedData)
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 })
  } catch (error: any) {
    console.error("[v0] API Error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
