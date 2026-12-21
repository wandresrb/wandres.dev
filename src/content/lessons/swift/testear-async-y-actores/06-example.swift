@Test func notificaAlCerrarLaConexion() async {
    await confirmation("se emite el evento de cierre") { confirmado in
        let conexion = Conexion()
        conexion.alCerrar = { confirmado() }
        await conexion.cerrar()
    }
}
