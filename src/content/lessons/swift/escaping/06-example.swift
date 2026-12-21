struct Configuracion {
  var alGuardar: () -> Void       // escapante sin atributo
}

func opcional(_ accion: (() -> Void)?) { }   // implicitamente escapante
