android {
    testOptions {
        managedDevices {
            localDevices {
                create("pixel6api34") {
                    device = "Pixel 6"
                    apiLevel = 34
                    systemImageSource = "aosp-atd"   // imagen ligera para pruebas
                }
            }
        }
        emulatorSnapshots { enableForTestFailures = true }
    }
}
