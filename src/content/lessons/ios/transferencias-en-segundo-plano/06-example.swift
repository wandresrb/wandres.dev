final class CoordinadorTransferencias: NSObject, URLSessionDownloadDelegate {
    static let compartido = CoordinadorTransferencias()
    var alTerminarEventos: (() -> Void)?

    func urlSession(_ sesion: URLSession,
                    downloadTask tarea: URLSessionDownloadTask,
                    didFinishDownloadingTo temporal: URL) {
        // Sincrono y ahora: al volver de este metodo el fichero ya no existe.
        let destino = URL.documentsDirectory.appending(path: tarea.taskDescription ?? "archivo")
        try? FileManager.default.removeItem(at: destino)
        try? FileManager.default.moveItem(at: temporal, to: destino)
        Registro.transferencias.marcarCompletada(tarea.taskDescription)
    }

    func urlSession(_ sesion: URLSession, task tarea: URLSessionTask, didCompleteWithError error: Error?) {
        guard let error else { return }
        let reanudable = (error as NSError).userInfo[NSURLSessionDownloadTaskResumeData] as? Data
        Registro.transferencias.marcarFallida(tarea.taskDescription, datosReanudacion: reanudable)
    }

    func urlSessionDidFinishEvents(forBackgroundURLSession sesion: URLSession) {
        DispatchQueue.main.async { self.alTerminarEventos?(); self.alTerminarEventos = nil }
    }
}
