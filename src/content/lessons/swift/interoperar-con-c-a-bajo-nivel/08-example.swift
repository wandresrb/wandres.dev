nonisolated(unsafe) var pulsos: UInt32 = 0

@_cdecl("TIM2_IRQHandler")
func manejadorTemporizador() {
    limpiarBanderaTemporizador()
    pulsos &+= 1
}
