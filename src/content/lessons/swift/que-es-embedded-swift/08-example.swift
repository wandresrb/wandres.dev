@_cdecl("main")
func main() -> Int32 {
    let led = Pin(numero: 25).comoSalida()
    var contador: UInt32 = 0
    while true {
        led.alternar()
        contador &+= 1
        esperar(ms: contador % 4 == 0 ? 100 : 500)
    }
}
