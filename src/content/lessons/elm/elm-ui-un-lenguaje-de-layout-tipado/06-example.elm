import Element exposing (layout)
import Element.Background as Background
import Element.Font as Font

view : Model -> Html Msg
view model =
    layout
        [ Background.color (rgb255 30 30 46)
        , Font.color (rgb255 205 214 244)
        , Font.size 16
        , padding 24
        ]
        (verPagina (verLateral model) (verPrincipal model))
