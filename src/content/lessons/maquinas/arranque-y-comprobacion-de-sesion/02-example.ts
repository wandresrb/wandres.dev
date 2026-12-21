// El modelo que produce el parpadeo
let usuario: Usuario | null = null
let cargando = false          // arranca en falso, aunque va a cargar

// El modelo que lo hace imposible
type Arranque =
  | { fase: 'comprobando' }
  | { fase: 'anonimo' }
  | { fase: 'autenticado'; usuario: Usuario }
