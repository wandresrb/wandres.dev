let temporal = context.makeUniqueName("acumulador")
return "let \(temporal) = \(arg); return \(temporal) * 2"
