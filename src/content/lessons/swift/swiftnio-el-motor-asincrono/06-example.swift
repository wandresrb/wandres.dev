ServerBootstrap(group: grupo)
    .childChannelInitializer { canal in
        canal.pipeline.configureHTTPServerPipeline().flatMap {
            canal.pipeline.addHandler(EcoHandler())
        }
    }
    .bind(host: "0.0.0.0", port: 8080)
