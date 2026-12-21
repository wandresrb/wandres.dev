-- Antes: un chiste solo podia estar en dos estados
type Estado
    = Borrador
    | Publicado

-- Despues: el dominio crece y aparece un tercer estado
type Estado
    = Borrador
    | Publicado
    | Archivado Posix

-- Cada case sobre Estado deja de compilar hasta cubrir el nuevo constructor
etiqueta : Estado -> String
etiqueta estado =
    case estado of
        Borrador ->
            "Sin publicar"

        Publicado ->
            "Visible"

        Archivado fecha ->
            "Archivado el " ++ formatearFecha fecha
