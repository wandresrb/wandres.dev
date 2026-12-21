// Una variante interna que va por delante para detectar roturas pronto.
flavorDimensions += "canal"
productFlavors {
    create("produccion") { targetSdk = 36 }
    create("interna")    { targetSdk = 37 }
}
