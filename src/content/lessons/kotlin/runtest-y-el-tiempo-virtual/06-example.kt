// Correcto: el TestResult se devuelve al runner
@Test
fun correcto() = runTest { assertEquals(2, sumar(1, 1)) }

// Incorrecto: en JS y Wasm el runner no espera y el test pasa sin comprobar nada
@Test
fun incorrecto() {
    runTest { assertEquals(2, sumar(1, 1)) }
}
