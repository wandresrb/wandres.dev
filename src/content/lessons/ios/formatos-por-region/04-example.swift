let creado = tarea.fecha

Text(creado.formatted(date: .abbreviated, time: .shortened))
Text(creado.formatted(.dateTime.weekday(.wide).day().month(.wide)))
Text(creado.formatted(.relative(presentation: .named)))
Text((inicio..<fin).formatted(date: .abbreviated, time: .omitted))
