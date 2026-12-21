// Demasiado ancho: se suscribe a todo el usuario para pintar un nombre.
const usuario = useStore((s) => s.usuario)
return <span>{usuario.nombre}</span>

// Estrecho: solo el campo consumido, comparado por valor.
const nombre = useStore((s) => s.usuario.nombre)

// La trampa: objeto nuevo en cada evaluacion, la comparacion por referencia siempre falla.
const { nombre, rol } = useStore((s) => ({ nombre: s.usuario.nombre, rol: s.usuario.rol }))
const { nombre, rol } = useStore(selector, shallow) // con comparacion superficial si es necesario
