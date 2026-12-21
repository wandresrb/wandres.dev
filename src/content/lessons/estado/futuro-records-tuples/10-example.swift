// Swift: value semantics. Copiar es barato por copy-on-write del runtime.
struct Estado { var todos: [Todo] }
var a = Estado(todos: [])
var b = a            // copia logica; la fisica solo ocurre si uno muta despues
b.todos.append(t)    // aqui, y solo aqui, se copia el array subyacente
