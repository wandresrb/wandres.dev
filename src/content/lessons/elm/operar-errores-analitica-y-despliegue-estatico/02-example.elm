type Peticion a
    = Pendiente
    | Cargando { desde : Time.Posix }
    | Completada a
    | Fallida Http.Error
    | Vencida
