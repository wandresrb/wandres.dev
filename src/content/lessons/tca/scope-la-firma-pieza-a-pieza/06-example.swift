Scope(state: \.contador, action: \.contador) {
  Contador()
  Analitica()      // otro reducer sobre el MISMO dominio del hijo
}
