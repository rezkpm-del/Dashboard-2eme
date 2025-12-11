-- Insertar datos de ejemplo en clientes
INSERT INTO clientes (nombre, email, estado) VALUES
  ('Juan Pérez', 'juan.perez@example.com', 'Activo'),
  ('María García', 'maria.garcia@example.com', 'Activo'),
  ('Carlos López', 'carlos.lopez@example.com', 'Inactivo'),
  ('Ana Martínez', 'ana.martinez@example.com', 'Activo'),
  ('Luis Rodríguez', 'luis.rodriguez@example.com', 'Activo'),
  ('Elena Fernández', 'elena.fernandez@example.com', 'Pendiente'),
  ('Miguel Sánchez', 'miguel.sanchez@example.com', 'Activo'),
  ('Laura Gómez', 'laura.gomez@example.com', 'Activo')
ON CONFLICT (email) DO NOTHING;

-- Insertar datos de ejemplo en gestión
INSERT INTO gestion (ref_cliente, tipo, descripcion, monto, fecha)
SELECT 
  c.id,
  (ARRAY['Consultoría', 'Servicio', 'Producto', 'Soporte'])[floor(random() * 4 + 1)],
  'Descripción de ejemplo',
  (random() * 10000)::decimal(10,2),
  NOW() - (random() * 90 || ' days')::interval
FROM clientes c
LIMIT 20;
