-- Drop existing policies if they exist and recreate them
-- This ensures clean setup without conflicts

-- Clean up euge table
DROP POLICY IF EXISTS "Allow all operations on euge" ON public.euge;
ALTER TABLE public.euge ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all operations on euge"
ON public.euge
FOR ALL
TO public
USING (true)
WITH CHECK (true);

-- Clean up obras table
DROP POLICY IF EXISTS "Allow all operations on obras" ON public.obras;
ALTER TABLE public.obras ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all operations on obras"
ON public.obras
FOR ALL
TO public
USING (true)
WITH CHECK (true);

-- Clean up vto_habilitaciones table
DROP POLICY IF EXISTS "Allow all operations on vto_habilitaciones" ON public.vto_habilitaciones;
ALTER TABLE public.vto_habilitaciones ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all operations on vto_habilitaciones"
ON public.vto_habilitaciones
FOR ALL
TO public
USING (true)
WITH CHECK (true);
