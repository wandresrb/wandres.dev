// Mal: se rompe en cuanto cambia el separador o hay letra de unidad.
let malo = carpeta + "/" + nombre

// Bien: la construccion conoce las reglas de cada sistema.
let bueno = URL(fileURLWithPath: carpeta).appendingPathComponent(nombre)
