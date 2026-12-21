// Duda tipica: por que esta pantalla recompone en cada fotograma al desplazar.
// Ninguna guia lo dice. El codigo de la funcion que se lee si.
val desplazamiento by remember { derivedStateOf { estadoLista.firstVisibleItemScrollOffset } }

// Peor todavia: leerlo directo en la composicion suscribe a cada cambio.
// Mejor: leerlo en la fase de dibujo o de disposicion, donde es barato.
Modifier.graphicsLayer { translationY = estadoLista.firstVisibleItemScrollOffset * 0.5f }
