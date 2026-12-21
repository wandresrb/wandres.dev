enum Medios {
    static func descargar(_ url: String) async throws -> UNNotificationAttachment {
        let (temporal, _) = try await URLSession.shared.download(from: URL(string: url)!)
        let destino = temporal.deletingLastPathComponent()
            .appendingPathComponent("adjunto.jpg")
        try FileManager.default.moveItem(at: temporal, to: destino)
        return try UNNotificationAttachment(identifier: "media", url: destino)
    }
}
