-- Un actualizador por nivel: recibe una funcion y devuelve otra
enUsuario : (Usuario -> Usuario) -> Modelo -> Modelo
enUsuario f modelo =
    { modelo | usuario = f modelo.usuario }

enAjustes : (Ajustes -> Ajustes) -> Usuario -> Usuario
enAjustes f u =
    { u | ajustes = f u.ajustes }

enNotificaciones : (Notificaciones -> Notificaciones) -> Ajustes -> Ajustes
enNotificaciones f a =
    { a | notificaciones = f a.notificaciones }

-- La composicion recorre el camino, y se lee de fuera hacia dentro
activarMovil : Modelo -> Modelo
activarMovil =
    enUsuario (enAjustes (enNotificaciones (\n -> { n | movil = True })))

-- Cada nivel se reutiliza para cualquier otro cambio de esa rama
cambiarIdioma : String -> Modelo -> Modelo
cambiarIdioma nuevo =
    enUsuario (enAjustes (\a -> { a | idioma = nuevo }))
