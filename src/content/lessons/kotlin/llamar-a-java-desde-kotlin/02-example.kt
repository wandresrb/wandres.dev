val hilo = Thread { println("trabajando") }

boton.addActionListener { evento -> manejar(evento) }

ejecutor.submit(Runnable { limpiar() })   // constructor SAM explicito
