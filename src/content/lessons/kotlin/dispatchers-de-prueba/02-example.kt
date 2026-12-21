@Test
fun elEstandarNoEjecutaHastaQueSeLoPides() = runTest {
    var visto = false
    launch { visto = true }          // encolada, no ejecutada
    assertFalse(visto)
    runCurrent()                     // ahora sí
    assertTrue(visto)
}

@Test
fun elNoConfinadoEjecutaAlVuelo() = runTest(UnconfinedTestDispatcher()) {
    var visto = false
    launch { visto = true }          // ejecutada dentro del propio launch
    assertTrue(visto)
}
