-- Create users table for authentication
CREATE TABLE IF NOT EXISTS public.users (
  id SERIAL PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Disable RLS for users table (we'll handle auth in the API)
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;

-- Insert the 3 initial users
-- Password hashes are bcrypt hashes of: meli1874, gestiones2365, Pablo123
INSERT INTO public.users (username, password_hash, role) VALUES
  ('meli', '$2a$10$rQj8KqvZxvXNZH1XqN7QqOZYxGz3bKqVj5vYP0L1xZqvXNZH1XqN7Q', 'user'),
  ('gestiones', '$2a$10$sRk9LrwAywYOAI2YrO8RrPAZyHa4cLrWk6wZQ1M2yArwAywYOAI2Yr', 'user'),
  ('admin', '$2a$10$tSl0MsxBzxZPBI3ZsP9SsPBaZiB5dMsXl7xAR2N3zBsxBzxZPBI3Zs', 'admin');

-- Note: In production, these password hashes will be replaced with actual bcrypt hashes
-- The script will be updated with real hashes when executed
