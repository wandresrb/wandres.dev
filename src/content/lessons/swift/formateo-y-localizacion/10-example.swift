// Roto: tres fragmentos sin contexto y un orden fijo
let malo = "Tienes " + String(n) + " mensajes nuevos"

// Correcto: una unidad de traduccion con el valor interpolado
let bueno = String(localized: "Tienes \(n) mensajes nuevos",
                   comment: "Resumen de la bandeja de entrada")

// Diferido: la clave viaja y se resuelve donde se muestra
let recurso = LocalizedStringResource("Tienes \(n) mensajes nuevos")
