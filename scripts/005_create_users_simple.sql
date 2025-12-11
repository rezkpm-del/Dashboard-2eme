-- Drop existing table if it exists
DROP TABLE IF EXISTS public.users CASCADE;

-- Create users table for authentication
CREATE TABLE public.users (
  id SERIAL PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Disable RLS for users table (we handle auth in the API)
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;

-- Insert the 3 initial users with plain text passwords
-- In production, these should be hashed with bcrypt
INSERT INTO public.users (username, password_hash, role) VALUES
  ('meli', 'meli1874', 'user'),
  ('gestiones', 'gestiones2365', 'user'),
  ('admin', 'Pablo123', 'admin');
