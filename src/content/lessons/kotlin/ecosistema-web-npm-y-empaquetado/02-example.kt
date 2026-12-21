kotlin {
    js {
        browser()
        binaries.executable()
    }
    sourceSets["jsMain"].dependencies {
        implementation("org.jetbrains.kotlinx:kotlinx-serialization-json:1.9.0")
        implementation(npm("date-fns", "4.1.0"))
    }
}
