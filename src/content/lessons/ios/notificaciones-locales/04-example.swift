let categoria = UNNotificationCategory(
    identifier: "TAREA",
    actions: [
        UNNotificationAction(identifier: "COMPLETAR", title: "Completar",
                             options: [.authenticationRequired]),
        UNTextInputNotificationAction(identifier: "NOTA", title: "Añadir nota",
                                      options: [], textInputButtonTitle: "Guardar",
                                      textInputPlaceholder: "Escribe algo")
    ],
    intentIdentifiers: [],
    options: [.customDismissAction]
)
UNUserNotificationCenter.current().setNotificationCategories([categoria])
