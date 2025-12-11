-- Drop existing users table if it exists
DROP TABLE IF EXISTS public.users CASCADE;

-- Create users table with role-based permissions
CREATE TABLE public.users (
  id SERIAL PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user',
  permissions JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Disable RLS for users table (we handle auth in the API)
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;

-- Insert the 5 users with their specific permissions
-- admin and meli: full access (can add to all tables)
-- gestiones: can only add to gestiones table
-- obras: can only add to obras table
-- habilitaciones: can only add to habilitaciones table

INSERT INTO public.users (username, password_hash, role, permissions) VALUES
  ('admin', 'pablo123', 'admin', '{"canAddGestiones": true, "canAddObras": true, "canAddHabilitaciones": true}'),
  ('meli', 'meli1874', 'full', '{"canAddGestiones": true, "canAddObras": true, "canAddHabilitaciones": true}'),
  ('gestiones', 'gestiones2365', 'gestiones', '{"canAddGestiones": true, "canAddObras": false, "canAddHabilitaciones": false}'),
  ('obras', 'obras4563', 'obras', '{"canAddGestiones": false, "canAddObras": true, "canAddHabilitaciones": false}'),
  ('habilitaciones', 'habilitaciones8769', 'habilitaciones', '{"canAddGestiones": false, "canAddObras": false, "canAddHabilitaciones": true}');

-- Create index on username for faster lookups
CREATE INDEX idx_users_username ON public.users(username);
