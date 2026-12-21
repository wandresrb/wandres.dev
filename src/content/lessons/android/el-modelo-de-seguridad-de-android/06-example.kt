override fun onTransact(codigo: Int, datos: Parcel, respuesta: Parcel?, banderas: Int): Boolean {
    // El kernel garantiza estos valores: el llamante no los elige.
    val uidLlamante = Binder.getCallingUid()
    if (checkCallingPermission(PERMISO_INTERNO) != PackageManager.PERMISSION_GRANTED) {
        throw SecurityException("Llamante $uidLlamante sin autorizacion")
    }
    return super.onTransact(codigo, datos, respuesta, banderas)
}
