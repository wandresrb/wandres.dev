// Acceso a la superficie no distribuida, solo si estamos en el mismo proceso
await ref.whenLocal { local in
    await local.compactarHistorial()
}
