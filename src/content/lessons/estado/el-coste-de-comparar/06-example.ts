// MAL: crea un objeto nuevo cada vez, la identidad nunca coincide
const datos = useStore(s => ({ nombre: s.nombre, edad: s.edad }))

// BIEN: primitivos estables, identidad suficiente y coste constante
const nombre = useStore(s => s.nombre)
const edad = useStore(s => s.edad)

// TAMBIEN BIEN: un objeto por comodidad, pero con igualdad superficial
const datos2 = useStore(s => ({ nombre: s.nombre, edad: s.edad }), superficial)
