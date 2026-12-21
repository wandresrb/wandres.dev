let a = Informe()
let b = Informe()
let c = Contenedor()

c.principal = a        // a y c pasan a la misma region
combinar(a, b)         // pasarlos juntos a una funcion los fusiona
