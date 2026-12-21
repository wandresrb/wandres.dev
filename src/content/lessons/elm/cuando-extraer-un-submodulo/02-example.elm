-- Estado duplicado: total puede quedar desincronizado de lineas
type alias Model =
    { lineas : List Linea, total : Centimos }

-- Derivado: la incoherencia deja de poder escribirse
type alias Model =
    { lineas : List Linea }

total : Model -> Centimos
total model =
    List.foldl (\linea acumulado -> acumulado + Linea.importe linea) 0 model.lineas
