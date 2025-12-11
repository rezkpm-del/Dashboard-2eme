export interface Euge {
  id_usuario?: number
  id_gestion?: number
  cliente?: string
  sucursal?: string
  n_gl?: string
  gestion?: string
  expediente?: string
  n_ppt?: string
  fecha_envio_ppt?: string
  fecha_aprobacion_ppt?: string
  estado_ppt?: string
  estado_gestion?: string
  [key: string]: any
}

export interface Obras {
  id_usuario?: number
  expediente?: string
  estado?: string
  fecha_revision?: string
  gestor?: string
  pasos_a_seguir?: string
  observaciones?: string
  [key: string]: any
}

export interface VtoHabilitaciones {
  id_usuario?: number
  suc?: string
  habilitacion?: string
  n_expediente?: string
  vto?: string
  comentarios?: string
  [key: string]: any
}
