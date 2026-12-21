#if hasFeature(ExistentialAny)
func procesar(_ elementos: [any Identificable]) { }
#else
func procesar(_ elementos: [Identificable]) { }
#endif

#if hasAttribute(retroactive)
extension Fecha: @retroactive Comparable { }
#endif
