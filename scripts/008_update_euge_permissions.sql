-- Update euge user permissions to match meli (full access)
UPDATE public.users
SET 
  role = 'full',
  permissions = '{"canAddGestiones": true, "canAddObras": true, "canAddHabilitaciones": true}'::jsonb,
  updated_at = NOW()
WHERE username = 'euge';

-- Verify the update
SELECT username, role, permissions FROM public.users WHERE username = 'euge';
