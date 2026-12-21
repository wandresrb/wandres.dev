.onChange(of: buzon) { _, _ in
    mensaje = nil            // la cascada evita detalles huerfanos
    rutaDetalle.removeAll()  // y limpia el historial de la columna
}
