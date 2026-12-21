// Frágil: la vista del nieto depende de la forma del estado del padre.
NietoView(store: store, valor: store.hijo.nieto.campo)

// Correcto: cada nivel recibe su propia lente y lee solo lo suyo.
NietoView(
  store: store.scope(state: \.hijo, action: \.hijo)
              .scope(state: \.nieto, action: \.nieto)
)
