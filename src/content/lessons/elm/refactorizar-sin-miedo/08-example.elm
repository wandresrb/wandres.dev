-- Peligro: dos Int contiguos con significados distintos
mover : Int -> Int -> Posicion -> Posicion

-- Remedio: tipos opacos que el compilador no puede confundir
type Fila
    = Fila Int

type Columna
    = Columna Int

mover : Fila -> Columna -> Posicion -> Posicion
