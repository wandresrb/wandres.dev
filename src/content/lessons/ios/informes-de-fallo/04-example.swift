// Cuatro fallos que llegan como EXC_BREAKPOINT y no como corrupcion de memoria
let usuario = cache[identificador]!          // desempaquetado forzado de nil
let primero = pendientes[0]                  // indice fuera de rango
let total = restantes - consumidos           // desbordamiento en enteros sin signo
let vista = contenedor as! PanelDetalle      // conversion descendente imposible
