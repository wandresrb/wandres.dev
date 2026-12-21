// verificación: comprobar que lanza lo correcto y seguir mirando otras cosas
#expect(throws: ErrorPago.tarjetaCaducada) { try pasarela.cobrar(tarjeta) }

// precondición: si esto no lanza, el resto de la prueba examinaría un estado imposible
try #require(throws: ErrorRed.self) { try cliente.sincronizar() }
