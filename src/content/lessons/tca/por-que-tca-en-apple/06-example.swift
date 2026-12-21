// A veces esto basta y TCA sobra: un @Observable directo
@Observable final class ContadorModelo {
  private(set) var cuenta = 0
  func incrementar() { cuenta += 1 }
  func decrementar() { cuenta -= 1 }
}
