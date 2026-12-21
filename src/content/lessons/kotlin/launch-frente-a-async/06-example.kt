val caro = async(start = CoroutineStart.LAZY) { calculoCostoso() }

if (haceFalta) {
    usar(caro.await())      // solo aqui empieza a ejecutarse
} else {
    caro.cancel()           // nunca llego a arrancar
}
