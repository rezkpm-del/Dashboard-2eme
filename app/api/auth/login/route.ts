import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json()

    console.log("[v0] Login attempt for username:", username)

    if (!username || !password) {
      console.log("[v0] Missing username or password")
      return NextResponse.json({ error: "Username and password are required" }, { status: 400 })
    }

    const supabase = createClient(supabaseUrl, supabaseKey)

    console.log("[v0] Querying database for user:", username)
    const { data: users, error } = await supabase.from("users").select("*").eq("username", username).limit(1)

    if (error) {
      console.error("[v0] Database error:", error)
      return NextResponse.json({ error: "Error al conectar con la base de datos" }, { status: 500 })
    }

    console.log("[v0] Query result:", users ? `Found ${users.length} user(s)` : "No users found")

    if (!users || users.length === 0) {
      console.log("[v0] User not found")
      return NextResponse.json({ error: "Usuario o contraseña incorrectos" }, { status: 401 })
    }

    const user = users[0]
    console.log("[v0] User found:", { id: user.id, username: user.username, role: user.role })
    console.log("[v0] Password comparison:", {
      provided: password,
      stored: user.password_hash,
      match: user.password_hash === password,
    })

    if (user.password_hash !== password) {
      console.log("[v0] Password mismatch")
      return NextResponse.json({ error: "Usuario o contraseña incorrectos" }, { status: 401 })
    }

    console.log("[v0] Login successful, returning user data")
    return NextResponse.json({
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        permissions: user.permissions,
      },
    })
  } catch (error) {
    console.error("[v0] Login error:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
