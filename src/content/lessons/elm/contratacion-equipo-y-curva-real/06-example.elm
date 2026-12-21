-- Lo que sustituye al conocimiento tacito: el tipo dice el proceso entero
type Suscripcion
    = Prueba { expira : Instante }
    | Activa { renueva : Instante, plan : Plan }
    | Vencida { desde : Instante }
    | Cancelada { motivo : Motivo }

-- Quien llega no necesita preguntar que estados existen ni que datos
-- lleva cada uno: estan escritos, y el compilador obliga a tratarlos todos
