enum Action {
  case cabecera(Cabecera.Action)                 // uno, siempre
  case editor(PresentationAction<Editor.Action>) // cero o uno
  case filas(IdentifiedActionOf<Fila>)           // cero o muchos
  case ruta(StackAction<Ruta.State, Ruta.Action>)// pila
}
