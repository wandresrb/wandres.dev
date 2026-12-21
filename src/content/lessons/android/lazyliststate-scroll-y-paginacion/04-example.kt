val mostrarBoton by remember {
    derivedStateOf { estado.firstVisibleItemIndex > 3 }
}

if (mostrarBoton) { BotonVolverArriba(onClick = { /* ... */ }) }
