// Inanición: si urgentes siempre tiene algo, normales no se lee jamás.
while (true) select<Unit> {
    urgentes.onReceive { atender(it) }
    normales.onReceive { atender(it) }
}
