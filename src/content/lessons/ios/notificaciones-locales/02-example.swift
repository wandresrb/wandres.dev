var comp = DateComponents()
comp.hour = 9
comp.minute = 0
comp.weekday = 3
comp.timeZone = TimeZone.current

let contenido = UNMutableNotificationContent()
contenido.title = "Revisión semanal"
contenido.body = "Tienes 4 tareas sin cerrar de la semana pasada"
contenido.threadIdentifier = "revision-semanal"
contenido.interruptionLevel = .timeSensitive
contenido.relevanceScore = 0.8

let peticion = UNNotificationRequest(
    identifier: "revision-semanal",
    content: contenido,
    trigger: UNCalendarNotificationTrigger(dateMatching: comp, repeats: true)
)
try await UNUserNotificationCenter.current().add(peticion)
