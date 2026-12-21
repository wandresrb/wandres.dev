val listState = rememberLazyListState()

// Sin derivar: la condicion se evalua y propaga en cada pixel de scroll
val mostrarBoton = listState.firstVisibleItemIndex > 0

// Derivando: solo se notifica cuando el resultado booleano cambia de verdad
val mostrarBoton by remember {
    derivedStateOf { listState.firstVisibleItemIndex > 0 }
}
