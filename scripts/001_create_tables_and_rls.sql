-- Crear tabla de clientes
CREATE TABLE IF NOT EXISTS clientes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nombre VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  estado VARCHAR(50) DEFAULT 'Activo',
  fecha_alta TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Crear tabla de gestión
CREATE TABLE IF NOT EXISTS gestion (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  ref_cliente UUID REFERENCES clientes(id) ON DELETE CASCADE,
  tipo VARCHAR(100) NOT NULL,
  descripcion TEXT,
  monto DECIMAL(10, 2),
  fecha TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilitar RLS en ambas tablas
ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE gestion ENABLE ROW LEVEL SECURITY;

-- Crear políticas RLS para acceso completo (ajusta según tus necesidades de seguridad)
-- Política para SELECT (leer)
CREATE POLICY "Permitir lectura a todos" ON clientes
  FOR SELECT USING (true);

CREATE POLICY "Permitir lectura a todos" ON gestion
  FOR SELECT USING (true);

-- Política para INSERT (crear)
CREATE POLICY "Permitir inserción a todos" ON clientes
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Permitir inserción a todos" ON gestion
  FOR INSERT WITH CHECK (true);

-- Política para UPDATE (actualizar)
CREATE POLICY "Permitir actualización a todos" ON clientes
  FOR UPDATE USING (true);

CREATE POLICY "Permitir actualización a todos" ON gestion
  FOR UPDATE USING (true);

-- Política para DELETE (eliminar)
CREATE POLICY "Permitir eliminación a todos" ON clientes
  FOR DELETE USING (true);

CREATE POLICY "Permitir eliminación a todos" ON gestion
  FOR DELETE USING (true);
