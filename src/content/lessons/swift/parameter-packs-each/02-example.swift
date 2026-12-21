// La forma vieja: una declaracion por aridad, para siempre
func juntar<A, B>(_ a: A, _ b: B) -> String { "\(a)\(b)" }
func juntar<A, B, C>(_ a: A, _ b: B, _ c: C) -> String { "\(a)\(b)\(c)" }
func juntar<A, B, C, D>(_ a: A, _ b: B, _ c: C, _ d: D) -> String { "\(a)\(b)\(c)\(d)" }
