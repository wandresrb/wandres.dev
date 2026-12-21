.onContinueUserActivity(NSUserActivityTypeBrowsingWeb) { actividad in
    guard let url = actividad.webpageURL,
          let nueva = pila(desde: url) else { return }
    path = nueva
}
