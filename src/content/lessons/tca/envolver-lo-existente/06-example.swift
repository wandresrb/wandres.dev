@DependencyClient
struct Conectividad {
  var estados: @Sendable () -> AsyncStream<Bool> = { .never }
}

extension Conectividad: DependencyKey {
  static let liveValue = Self(
    estados: {
      AsyncStream { continuacion in
        let observador = NotificationCenter.default.addObserver(
          forName: .reachabilityChanged, object: nil, queue: nil
        ) { nota in
          continuacion.yield(nota.userInfo?["online"] as? Bool ?? false)
        }
        continuacion.onTermination = { _ in
          NotificationCenter.default.removeObserver(observador)
        }
      }
    }
  )
}
