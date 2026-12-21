Text(entry.finPrevisto, style: .timer)          // se refresca solo, cada segundo
Text(entry.inicio ... entry.fin)                // rango vivo
Text(entry.capturadoEn, style: .relative)       // hace tres minutos

if entry.estaObsoleto {
    Label("Sin conexion", systemImage: "wifi.slash")
        .font(.caption2)
}
