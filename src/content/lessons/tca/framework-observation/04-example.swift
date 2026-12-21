@Observable
final class Sesion {
  var usuario = ""
  var noLeidos = 0
  @ObservationIgnored var cacheDeDisco: Cache?
}
