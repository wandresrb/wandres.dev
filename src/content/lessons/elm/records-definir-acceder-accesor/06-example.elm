-- Dos nombres, un unico tipo: son intercambiables
type alias Punto2D = { x : Float, y : Float }
type alias Vector2D = { x : Float, y : Float }

sumar : Punto2D -> Vector2D -> Punto2D
sumar p v =
    { x = p.x + v.x, y = p.y + v.y }

-- Para que el compilador los distinga hace falta un custom type
type Metros
    = Metros Float

type Segundos
    = Segundos Float
