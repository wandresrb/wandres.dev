// DOS identidades distintas: cada rama es su propia posicion
if compacto {
    Contador()      // identidad A
} else {
    Contador()      // identidad B, estado independiente
}

// UNA sola identidad: la misma posicion con parametros distintos
Contador()
    .frame(width: compacto ? 120 : 240)
