let grupo = ServiceGroup(
    services: [app, trabajadorDeColas],
    gracefulShutdownSignals: [.sigterm, .sigint],
    logger: logger
)
try await grupo.run()
