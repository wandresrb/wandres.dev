// Propagar invalidaciones, no estado: mensajes diminutos y sin version.
canal.onmessage = (e) => {
  if (e.data.tipo === 'invalidar') {
    store.dispatch(api.util.invalidateTags(e.data.etiquetas))
  }
}
