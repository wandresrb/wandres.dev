// El antipatron que aparece en produccion mas veces de lo tolerable.
func urlSession(_ s: URLSession, didReceive reto: URLAuthenticationChallenge) async
    -> (URLSession.AuthChallengeDisposition, URLCredential?) {
    let confianza = reto.protectionSpace.serverTrust!
    return (.useCredential, URLCredential(trust: confianza))   // acepta cualquier cosa
}
