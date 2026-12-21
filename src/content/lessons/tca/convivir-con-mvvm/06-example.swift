.sheet(item: $store.scope(state: \.editorLegado, action: \.editorLegado)) { semillaStore in
  EditorLegadoVista(
    pedido: semillaStore.pedido,
    alGuardar: { store.send(.editorLegado(.presented(.guardo($0)))) },
    alCancelar: { store.send(.editorLegado(.presented(.cancelo))) }
  )
}
