@_cdecl("main")
func main() -> Int32 {
    configurarReloj()
    let led = Pin(numero: 25).comoSalida()
    while true {
        led.alternar()
        esperar(ms: 500)
    }
}
