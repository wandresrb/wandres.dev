import Element exposing (Element, el, html, htmlAttribute)
import Html
import Html.Attributes

-- Un componente de terceros que produce el nodo estandar
verCalendario : Model -> Element Msg
verCalendario model =
    el [ width fill ]
        (html (Calendario.view model.fechas))

-- Una animacion por fotogramas definida en la hoja externa
verCargando : Element msg
verCargando =
    el
        [ htmlAttribute (Html.Attributes.class "pulso")
        , width (px 32)
        , height (px 32)
        ]
        Element.none
