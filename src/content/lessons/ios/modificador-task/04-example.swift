try await Task.sleep(for: .seconds(2))        // lanza CancellationError
let (datos, _) = try await URLSession.shared.data(from: url)  // lanza
