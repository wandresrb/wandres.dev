// mal: el filtro pudo cambiar durante la espera
func aplicar() async {
    let filtro = self.filtroActual
    let datos = await api.consultar(filtro)
    self.resultados = datos            // puede no corresponder a filtroActual
}
