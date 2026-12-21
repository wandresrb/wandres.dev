// La vista se ve obligada a inventar una precedencia que el tipo no fija
if (state.error != null) Aviso(state.error)
else if (state.cargando) Spinner()
else if (state.datos != null) Filas(state.datos)
else Nada()   // el limbo: ¿que se pinta aqui?
