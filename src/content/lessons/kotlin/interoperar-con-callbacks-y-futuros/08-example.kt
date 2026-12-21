val testigo = cont.tryResume(valor)
if (testigo != null) cont.completeResume(testigo)
else registrar.advertir("respuesta duplicada descartada")
