kotlin {
    sourceSets {
        commonTest.dependencies {
            implementation(kotlin("test"))
        }
    }
}

// Esta línea es la que elige JUnit 5 en lugar de JUnit 4
tasks.withType<Test>().configureEach { useJUnitPlatform() }
