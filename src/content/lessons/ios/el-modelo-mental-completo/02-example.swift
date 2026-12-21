// La misma pantalla, dos mentalidades opuestas.

// Imperativa: hay un objeto y le doy ordenes.
//   tabla.recargar(); boton.isEnabled = false; etiqueta.text = "3 items"

// Declarativa: hay un estado y describo su proyeccion.
struct Bandeja: View {
    @State private var modelo = BandejaModelo()

    var body: some View {
        List(modelo.tareas) { tarea in
            FilaTarea(tarea: tarea)
        }
        .overlay { if modelo.cargando { ProgressView() } }
        .task { await modelo.cargar() }   // efecto atado al ciclo de la vista
    }
}
