val alcance = rememberCoroutineScope()

BotonVolverArriba(onClick = {
    alcance.launch { estado.animateScrollToItem(index = 0) }
})
