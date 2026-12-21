// Para personas: sensible a la configuracion regional
let visible = fecha.formatted(date: .long, time: .omitted)

// Para maquinas: estable en todas partes
let intercambio = fecha.formatted(.iso8601)
let numeroEstable = valor.formatted(.number
  .grouping(.never)
  .locale(Locale(identifier: "en_US_POSIX")))
