Text("\(pendientes) tareas pendientes")

let resumen = String(localized: "bandeja.no.leidos.\(sinLeer)",
                     defaultValue: "\(sinLeer) mensajes sin leer",
                     comment: "Resumen de la bandeja, cantidad variable")
