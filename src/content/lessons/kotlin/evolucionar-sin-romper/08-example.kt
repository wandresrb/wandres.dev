// En una biblioteca publicada, esto anade un simbolo y no destruye ninguno
public fun conectar(host: String): Conexion =
    conectar(host, Opciones.PorDefecto)

public fun conectar(host: String, opciones: Opciones): Conexion { /* ... */ }
