func contador() -> AsyncStream<Int> {
    AsyncStream { continuation in
        Task {
            for i in 1...5 {
                try? await Task.sleep(for: .seconds(1))
                continuation.yield(i)        // emite un valor
            }
            continuation.finish()            // termina el flujo
        }
    }
}

// consumirlo:
for await n in contador() {
    print(n)   // 1, 2, 3, 4, 5, uno por segundo
}
