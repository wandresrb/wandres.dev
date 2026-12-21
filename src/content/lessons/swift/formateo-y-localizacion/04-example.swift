let ahora = Date.now

print(ahora.formatted(date: .abbreviated, time: .shortened))
print(ahora.formatted(.dateTime.year().month(.wide).day()))
print(ahora.formatted(.relative(presentation: .named)))

let distancia = Measurement(value: 5, unit: UnitLength.kilometers)
print(distancia.formatted(.measurement(width: .abbreviated)))

let bytes = 1_536_000
print(bytes.formatted(.byteCount(style: .file)))

let nombres = ["Ada", "Alan", "Grace"]
print(nombres.formatted(.list(type: .and)))

let intervalo = ahora..<ahora.addingTimeInterval(3600)
print(intervalo.formatted(date: .omitted, time: .shortened))
