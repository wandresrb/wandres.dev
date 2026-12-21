TimelineView(.animation(minimumInterval: 1.0 / 60.0)) { contexto in
    Canvas { ctx, size in
        let t = contexto.date.timeIntervalSinceReferenceDate
        for particula in sistema.particulas {
            let p = particula.posicion(en: t, dentro: size)
            ctx.opacity = particula.vida(en: t)
            ctx.fill(Path(ellipseIn: CGRect(origin: p, size: .init(width: 4, height: 4))),
                     with: .color(particula.color))
        }
    }
}
