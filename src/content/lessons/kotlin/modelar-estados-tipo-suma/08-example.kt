// antes: la logica de interpretacion vivia en cada consumidor
if (state.error != null) mostrarError(state.error)
else if (state.cargando) mostrarSpinner()
else if (state.datos != null && state.datos.isNotEmpty()) mostrar(state.datos)
else mostrarVacio()
