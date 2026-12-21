@Reducer
struct Sesion {
  @Dependency(\.continuousClock) var clock

  // El reducer pide el paso del tiempo; no lo produce
}
