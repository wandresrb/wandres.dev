type Peticion =
  | { estado: 'inicial' }
  | { estado: 'cargando' }
  | { estado: 'error'; error: string }
  | { estado: 'listo'; datos: Usuario[] }
