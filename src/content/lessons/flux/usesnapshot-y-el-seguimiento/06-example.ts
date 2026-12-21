// explicito: la dependencia es codigo que alguien escribio y puede olvidar
const nombre = useStore((s) => s.perfil.nombre)

// observado: la dependencia es un hecho del render, no una declaracion
const snap = useSnapshot(estado)
const otroNombre = snap.perfil.nombre
