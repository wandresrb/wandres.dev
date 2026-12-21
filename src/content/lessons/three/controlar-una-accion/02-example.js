const accion = mixer.clipAction( clip );

accion.play();     // registra la accion en el mixer, empieza a evaluarse
accion.stop();     // la des-registra y la resetea
accion.reset();    // resetea sin des-registrar
