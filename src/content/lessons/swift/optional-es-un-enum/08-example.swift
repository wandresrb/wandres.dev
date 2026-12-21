func registrar(_ apodo: String?) { print(apodo as Any) }

registrar("jefa")                 // el compilador escribe Optional.some por ti
let doble: Int?? = Int?.some(3)   // un opcional dentro de otro opcional: dos etiquetas
