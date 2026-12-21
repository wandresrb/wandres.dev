// Cada render fabrica un objeto distinto con el mismo contenido.
const opciones = { orden: 'asc', pagina: 1 }
useEffect(() => { cargar(opciones) }, [opciones]) // se ejecuta siempre

// Correcciones, de la mas barata a la mas estructural.
const OPCIONES = { orden: 'asc', pagina: 1 }          // fuera del componente: una sola vez
useEffect(() => { cargar({ orden, pagina }) }, [orden, pagina]) // depende de primitivos
const opts = useMemo(() => ({ orden, pagina }), [orden, pagina]) // identidad estable
