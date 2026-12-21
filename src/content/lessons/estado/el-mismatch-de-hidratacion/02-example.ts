// El instante lo fija el servidor y viaja deshidratado
const publicado = new Date(props.publicadoISO) // misma marca en ambos lados

// El identificador lo deriva el framework de la posicion en el arbol
const idCampo = useId() // estable entre servidor y cliente
