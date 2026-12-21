type Route
    = Inicio
    | Informes
    | DetalleInforme IdInforme
    | Ajustes
    | NoEncontrada

parser : Parser (Route -> a) a
parser =
    Parser.oneOf
        [ Parser.map Inicio Parser.top
        , Parser.map Informes (Parser.s "informes")
        , Parser.map DetalleInforme (Parser.s "informes" </> idInformeParser)
        , Parser.map Ajustes (Parser.s "ajustes")
        ]
