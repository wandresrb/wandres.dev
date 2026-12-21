@Reducer
struct Informe {
  @Dependency(\.date.now) var ahora
  @Dependency(\.calendar) var calendar
  @Dependency(\.timeZone) var timeZone

  // La lógica de agrupar por dia depende de las tres, no solo del instante
}
