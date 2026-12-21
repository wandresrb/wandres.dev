val pendiente = PendingIntent.getActivity(
    context,
    0,
    Intent(context, DetalleActivity::class.java),   // base explicita, no implicita
    PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
)
