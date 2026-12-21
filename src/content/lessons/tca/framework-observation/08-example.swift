withObservationTracking {
  _ = sesion.usuario          // se apunta \.usuario
} onChange: {
  print("algo que leimos va a cambiar")  // se dispara como maximo una vez
}
