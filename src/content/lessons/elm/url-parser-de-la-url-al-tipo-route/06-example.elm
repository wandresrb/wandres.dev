toString : Route -> String
toString ruta =
    case ruta of
        Inicio ->
            "/"

        Articulos ->
            "/articulos"

        Articulo id ->
            "/articulos/" ++ String.fromInt id

        Perfil nombre ->
            "/perfil/" ++ nombre

        Buscar termino pagina ->
            "/buscar?q="
                ++ Maybe.withDefault "" termino
                ++ "&pagina="
                ++ String.fromInt pagina

        NoEncontrado ->
            "/404"
