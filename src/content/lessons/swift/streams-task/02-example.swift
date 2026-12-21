for await ubicacion in gestorUbicacion.actualizaciones {
    print("Nueva posición: \(ubicacion)")
    // el bucle continúa cada vez que llega una ubicación nueva
}
