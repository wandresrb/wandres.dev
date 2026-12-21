struct MedirTiempo: RouterMiddleware {
    func handle(_ peticion: Request, context: Contexto,
                next: (Request, Contexto) async throws -> Response) async throws -> Response {
        let inicio = ContinuousClock.now
        defer { context.logger.info("duracion \(ContinuousClock.now - inicio)") }
        return try await next(peticion, context)
    }
}
