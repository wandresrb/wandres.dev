// Leer un elemento cualquiera de la pila
state.camino[id: id]

// Estrecharlo a un caso y mutarlo en su sitio
state.camino[id: idDelCatalogo, case: \.catalogo]?.filtro = .recientes

// Recorrer la pila buscando a quién avisar
for id in state.camino.ids {
  state.camino[id: id, case: \.listaResenas]?.ocultar(autorID)
}
