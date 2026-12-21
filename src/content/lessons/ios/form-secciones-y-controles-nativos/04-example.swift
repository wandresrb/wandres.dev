Section("Recordatorio") {
    Picker("Prioridad", selection: $prioridad) {
        ForEach(Prioridad.allCases) { p in
            Text(p.titulo).tag(p)
        }
    }
    Stepper("Repetir \(repeticiones) veces",
            value: $repeticiones, in: 1...10)
    DatePicker("Cuándo", selection: $fecha,
               in: Date.now...,
               displayedComponents: [.date, .hourAndMinute])
}
