-- Simplified SQL - enabling RLS and creating single policy per table

-- Enable RLS on euge table
ALTER TABLE public.euge ENABLE ROW LEVEL SECURITY;

-- Create policy for euge
CREATE POLICY "Allow all operations on euge"
ON public.euge
FOR ALL
TO public
USING (true)
WITH CHECK (true);

-- Enable RLS on obras table
ALTER TABLE public.obras ENABLE ROW LEVEL SECURITY;

-- Create policy for obras
CREATE POLICY "Allow all operations on obras"
ON public.obras
FOR ALL
TO public
USING (true)
WITH CHECK (true);

-- Enable RLS on vto_habilitaciones table
ALTER TABLE public.vto_habilitaciones ENABLE ROW LEVEL SECURITY;

-- Create policy for vto_habilitaciones
CREATE POLICY "Allow all operations on vto_habilitaciones"
ON public.vto_habilitaciones
FOR ALL
TO public
USING (true)
WITH CHECK (true);
