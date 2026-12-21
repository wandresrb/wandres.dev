import Url.Parser as P exposing ((</>), (<?>))
import Url.Parser.Query as Q

parser : P.Parser (Route -> a) a
parser =
    P.oneOf
        [ P.map Inicio P.top
        , P.map Articulos (P.s "articulos")
        , P.map Articulo (P.s "articulos" </> P.int)
        , P.map Perfil (P.s "perfil" </> P.string)
        , P.map Buscar
            (P.s "buscar"
                <?> Q.string "q"
                <?> Q.map (Maybe.withDefault 1) (Q.int "pagina")
            )
        ]

parse : Url -> Route
parse url =
    Maybe.withDefault NoEncontrado (P.parse parser url)
