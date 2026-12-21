private val elegirFoto = registerForActivityResult(
    ActivityResultContracts.PickVisualMedia(),
) { uri -> uri?.let { cargarAvatar(it) } }

private fun alPulsarCambiarAvatar() {
    elegirFoto.launch(
        PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly),
    )
}
