sourceSets {
    // Solo los objetivos que tienen sistema de ficheros de verdad
    val posixMain by creating { dependsOn(commonMain.get()) }
    linuxX64Main.get().dependsOn(posixMain)
    macosArm64Main.get().dependsOn(posixMain)
}
