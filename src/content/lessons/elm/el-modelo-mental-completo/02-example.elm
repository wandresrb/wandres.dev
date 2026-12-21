-- Las tres funciones que definen una aplicacion entera.
-- Ninguna ejecuta nada: las tres construyen descripciones.

update : Msg -> Model -> ( Model, Cmd Msg )
view : Model -> Html Msg
subscriptions : Model -> Sub Msg

-- Y el runtime, que no escribes, cierra el bucle:
--   estado actual  ->  view      ->  pintado
--   evento         ->  Msg       ->  update
--   Cmd            ->  ejecucion ->  Msg de vuelta
