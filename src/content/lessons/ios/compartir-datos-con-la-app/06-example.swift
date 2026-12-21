WidgetCenter.shared.reloadTimelines(ofKind: "SaldoWidget")   // preciso
WidgetCenter.shared.reloadAllTimelines()                     // caro, ultimo recurso

let instalados = await WidgetCenter.shared.currentConfigurations()
