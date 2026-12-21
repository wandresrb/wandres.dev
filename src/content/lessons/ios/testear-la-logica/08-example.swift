final class ProtocoloFalso: URLProtocol {
    nonisolated(unsafe) static var responder: ((URLRequest) -> (HTTPURLResponse, Data))!
    override class func canInit(with peticion: URLRequest) -> Bool { true }
    override class func canonicalRequest(for p: URLRequest) -> URLRequest { p }
    override func stopLoading() {}

    override func startLoading() {
        let (respuesta, datos) = Self.responder(request)
        client?.urlProtocol(self, didReceive: respuesta, cacheStoragePolicy: .notAllowed)
        client?.urlProtocol(self, didLoad: datos)
        client?.urlProtocolDidFinishLoading(self)
    }
}
