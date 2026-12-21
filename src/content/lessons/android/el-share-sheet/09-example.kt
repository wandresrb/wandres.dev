val destino = ShortcutInfoCompat.Builder(context, "conversacion_$id")
    .setShortLabel(nombre)
    .setIcon(IconCompat.createWithAdaptiveBitmap(avatar))
    .setCategories(setOf("com.ejemplo.categoria.CONVERSACION"))
    .setLongLived(true)                     // el sistema puede mostrarlo tras retirarlo
    .setIntent(Intent(Intent.ACTION_VIEW).setPackage(context.packageName))
    .build()

ShortcutManagerCompat.pushDynamicShortcut(context, destino)
