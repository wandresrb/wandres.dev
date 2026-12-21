testOptions {
    managedDevices.localDevices {
        create("apiMinima") { device = "Pixel 6"; apiLevel = 26 }
        create("apiActual") { device = "Pixel 8"; apiLevel = 36 }
        create("tableta")   { device = "Pixel Tablet"; apiLevel = 36 }
    }
}
