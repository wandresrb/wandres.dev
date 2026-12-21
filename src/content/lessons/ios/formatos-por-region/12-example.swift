let altura = Measurement(value: 1.78, unit: UnitLength.meters)
Text(altura.formatted(.measurement(width: .abbreviated, usage: .personHeight)))

let temperatura = Measurement(value: 21, unit: UnitTemperature.celsius)
Text(temperatura.formatted(.measurement(width: .abbreviated, usage: .weather)))
