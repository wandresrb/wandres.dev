extension XCTestCase {
    func rastrearFugas(_ instancia: AnyObject,
                       fichero: StaticString = #filePath,
                       linea: UInt = #line) {
        addTeardownBlock { [weak instancia] in
            XCTAssertNil(instancia,
                         "Instancia no liberada. Posible ciclo de retencion.",
                         file: fichero, line: linea)
        }
    }
}

// En cada fabrica de sujetos bajo prueba
func hacerSut(fichero: StaticString = #filePath, linea: UInt = #line) -> Presentador {
    let servicio = ServicioFalso()
    let sut = Presentador(servicio: servicio)
    rastrearFugas(servicio, fichero: fichero, linea: linea)
    rastrearFugas(sut, fichero: fichero, linea: linea)
    return sut
}
