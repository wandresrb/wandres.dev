// Como se escribe
tasks.withType<Test> { useJUnitPlatform() }

// Que significa, con todo explicito
tasks.withType(Test::class.java, { tarea: Test -> tarea.useJUnitPlatform() })
