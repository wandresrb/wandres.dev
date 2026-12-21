// MAL: dos fuentes de verdad que hay que mantener a mano
@State private var tareas: [Tarea] = []
@State private var pendientes: Int = 0       // se olvidara de actualizarse

// BIEN: una fuente, el resto se calcula en cada evaluacion
@State private var tareas: [Tarea] = []
private var pendientes: Int { tareas.filter { !$0.hecha }.count }
