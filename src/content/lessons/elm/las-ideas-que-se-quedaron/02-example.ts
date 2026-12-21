// Antes: cuatro campos que permiten dieciseis combinaciones,
// de las cuales solo tres tienen sentido
type Pantalla = {
  cargando: boolean
  error: string | null
  datos: Usuario[] | null
  vacio: boolean
}

// Despues: tres estados y ninguno mas
type Pantalla =
  | { estado: 'cargando' }
  | { estado: 'error'; mensaje: string }
  | { estado: 'listo'; datos: Usuario[] }
