let creditosRestantes = state.$usuario.withLock { usuario -> Int in
  usuario.creditos -= coste
  return usuario.creditos
}
