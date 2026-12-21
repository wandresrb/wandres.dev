// Sintoma: escribes y el campo revierte solo
.onChange(of: usuario.nombre) { _, nuevo in
    nombre = nuevo          // pisa lo que el usuario acaba de teclear
}
