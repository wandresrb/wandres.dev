@Test(.timeLimit(.minutes(1)))
func elSensorEmiteLecturasCrecientes() async throws {
    var lecturas: [Double] = []
    for await lectura in sensor.lecturas {
        lecturas.append(lectura)
        if lecturas.count == 5 { break }
    }
    #expect(lecturas == lecturas.sorted())
}
