let configuracion = URLSessionConfiguration.background(withIdentifier: "com.ejemplo.sync")
configuracion.isDiscretionary = true              // el sistema elige el momento oportuno
configuracion.waitsForConnectivity = true          // en lugar de fallar y reintentar en bucle
configuracion.allowsExpensiveNetworkAccess = false // respeta datos moviles caros
configuracion.allowsConstrainedNetworkAccess = false // respeta el modo de datos reducidos
configuracion.sessionSendsLaunchEvents = true
