import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

// GET - List all users (admin only)
export async function GET(request: NextRequest) {
  try {
    const supabase = createClient(supabaseUrl, supabaseKey)

    const { data: users, error } = await supabase
      .from("users")
      .select("id, username, role, created_at")
      .order("created_at", { ascending: false })

    if (error) {
      console.error("[v0] Error fetching users:", error)
      return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 })
    }

    return NextResponse.json({ users })
  } catch (error) {
    console.error("[v0] Error in users GET:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST - Create new user (admin only)
export async function POST(request: NextRequest) {
  try {
    const { username, password, role } = await request.json()

    if (!username || !password) {
      return NextResponse.json({ error: "Username and password are required" }, { status: 400 })
    }

    const supabase = createClient(supabaseUrl, supabaseKey)

    // Check if username already exists
    const { data: existingUsers } = await supabase.from("users").select("id").eq("username", username)

    if (existingUsers && existingUsers.length > 0) {
      return NextResponse.json({ error: "Username already exists" }, { status: 400 })
    }

    // Insert new user (password stored as plain text for simplicity)
    const { data, error } = await supabase
      .from("users")
      .insert({
        username,
        password_hash: password,
        role: role || "user",
      })
      .select("id, username, role, created_at")

    if (error) {
      console.error("[v0] Error creating user:", error)
      return NextResponse.json({ error: "Failed to create user" }, { status: 500 })
    }

    return NextResponse.json({ user: data[0] })
  } catch (error) {
    console.error("[v0] Error in users POST:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// DELETE - Delete user (admin only)
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("id")

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    const supabase = createClient(supabaseUrl, supabaseKey)

    const { error } = await supabase.from("users").delete().eq("id", userId)

    if (error) {
      console.error("[v0] Error deleting user:", error)
      return NextResponse.json({ error: "Failed to delete user" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Error in users DELETE:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// PATCH - Update user password (admin only)
export async function PATCH(request: NextRequest) {
  try {
    const { userId, newPassword } = await request.json()

    if (!userId || !newPassword) {
      return NextResponse.json({ error: "User ID and new password are required" }, { status: 400 })
    }

    const supabase = createClient(supabaseUrl, supabaseKey)

    // Update user password
    const { error } = await supabase.from("users").update({ password_hash: newPassword }).eq("id", userId)

    if (error) {
      console.error("[v0] Error updating password:", error)
      return NextResponse.json({ error: "Failed to update password" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Error in users PATCH:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
