-- Create a function to get user by username
-- This bypasses the REST API cache issues
CREATE OR REPLACE FUNCTION get_user_by_username(p_username TEXT)
RETURNS TABLE (
  id INTEGER,
  username TEXT,
  password_hash TEXT,
  role TEXT,
  permissions JSONB,
  created_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT u.id, u.username, u.password_hash, u.role, u.permissions, u.created_at, u.updated_at
  FROM public.users u
  WHERE u.username = p_username
  LIMIT 1;
END;
$$;
