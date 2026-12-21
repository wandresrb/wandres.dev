// Hummingbird: compones el router, luego la aplicacion, luego la sirves
let router = Router()
router.middlewares.add(LogRequestsMiddleware(.info))
router.get("salud") { _, _ in "ok" }

let app = Application(router: router, configuration: .init(address: .hostname("0.0.0.0", port: 8080)))
try await app.runService()
