let items = ["Ingresos", "Gastos", "Margen"]
let mostrarAviso = true

let pagina = div("informe") {
    p { "Resumen del trimestre" }
    if mostrarAviso {
        p { "Cifras provisionales" }
    }
    ul {
        for item in items {
            li { item }
        }
    }
}
