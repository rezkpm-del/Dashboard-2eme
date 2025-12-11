-- Disable RLS on all tables to allow full access
-- This is the simplest solution when you have RLS enabled but no policies

ALTER TABLE public.euge DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.obras DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.vto_habilitaciones DISABLE ROW LEVEL SECURITY;
