type Figura
    = Circulo Float
    | Rectangulo Float Float
    | Punto

areaAproximada : Figura -> Float
areaAproximada figura =
    case figura of
        Circulo radio ->
            3.1416 * radio * radio

        Rectangulo ancho alto ->
            ancho * alto

        Punto ->
            0
