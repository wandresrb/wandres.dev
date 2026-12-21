// Paso 2: coexistencia temporal. Nada se rompe mientras dura la migracion.
const [pagina, setPagina] = useState(paginaDelStore)
useEffect(() => { dispatch(paginaCambiada(pagina)) }, [pagina])

// Paso 4: cuando el ultimo lector externo ha migrado, el campo se borra
// y el estado local queda como unica fuente. La sincronizacion desaparece.
const [pagina, setPagina] = useState(1)
