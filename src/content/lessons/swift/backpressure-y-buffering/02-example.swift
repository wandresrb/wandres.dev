public enum BufferingPolicy {
    case unbounded                  // sin limite
    case bufferingOldest(Int)       // conserva los N mas antiguos
    case bufferingNewest(Int)       // conserva los N mas recientes
}

let (flujo, cont) = AsyncStream.makeStream(of: Muestra.self,
                                           bufferingPolicy: .bufferingNewest(1))
