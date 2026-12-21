type EstadoCarga
    = Inactivo
    | Cargando
    | Exito (List Usuario)
    | Error Http.Error
    | Cancelado
