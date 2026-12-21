local plugin = {
  nombre = "buscador",
  dependencias = { "plenary", "telescope" },
  opciones = {
    ventana = { borde = "redondeado", ancho = 0.8 },
    atajos  = {
      { modo = "n", tecla = "ff", accion = "buscar_archivos" },
      { modo = "n", tecla = "fg", accion = "buscar_texto" },
    },
  },
  al_cargar = function(self) return "cargado " .. self.nombre end,
}
