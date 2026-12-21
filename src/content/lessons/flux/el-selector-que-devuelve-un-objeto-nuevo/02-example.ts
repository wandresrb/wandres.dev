// Las cuatro formas cotidianas del mismo error.
useSelector((s: RootState) => ({ nombre: s.u.nombre, rol: s.u.rol }))     // literal de objeto
useSelector((s: RootState) => s.tareas.lista.filter((t) => !t.hecha))     // array derivado
useSelector((s: RootState) => [s.a.total, s.b.total])                     // tupla
useSelector((s: RootState) => Object.values(s.entidades))                 // proyeccion

// La version inofensiva: la identidad del valor coincide con su contenido.
useSelector((s: RootState) => s.u.nombre)
