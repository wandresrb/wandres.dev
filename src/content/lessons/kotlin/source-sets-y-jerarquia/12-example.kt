sourceSets {
    val jvmAndAndroidMain by creating { dependsOn(commonMain.get()) }
    jvmMain.get().dependsOn(jvmAndAndroidMain)
    androidMain.get().dependsOn(jvmAndAndroidMain)
}
