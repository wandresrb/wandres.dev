let info = ProcessInfo.processInfo
if info.isLowPowerModeEnabled || info.thermalState == .serious {
    sincronizador.reducirCadencia()
    precarga.desactivar()
}
