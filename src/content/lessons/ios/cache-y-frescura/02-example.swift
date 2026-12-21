let cache = URLCache(
    memoryCapacity: 32 * 1024 * 1024,      // 32 MB en RAM
    diskCapacity: 256 * 1024 * 1024,       // 256 MB en disco
    directory: nil
)

let configuracion = URLSessionConfiguration.default
configuracion.urlCache = cache
configuracion.requestCachePolicy = .useProtocolCachePolicy
let sesion = URLSession(configuration: configuracion)
