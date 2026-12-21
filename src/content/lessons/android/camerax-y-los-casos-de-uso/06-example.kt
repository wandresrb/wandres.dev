val proveedor = ProcessCameraProvider.awaitInstance(contexto)

proveedor.unbindAll()
val camara = proveedor.bindToLifecycle(
    lifecycleOwner,
    CameraSelector.DEFAULT_BACK_CAMERA,
    preview,
    captura,
    analisis,
)

camara.cameraInfo.torchState.observe(lifecycleOwner) { estado -> pintarLinterna(estado) }
