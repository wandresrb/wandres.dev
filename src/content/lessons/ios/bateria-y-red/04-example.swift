import BackgroundTasks

// Refresco corto y frecuente: actualizar contenido ligero
let refresco = BGAppRefreshTaskRequest(identifier: "com.ejemplo.refresco")
refresco.earliestBeginDate = Date(timeIntervalSinceNow: 3600)

// Procesamiento largo: mantenimiento, indexado, limpieza
let proceso = BGProcessingTaskRequest(identifier: "com.ejemplo.mantenimiento")
proceso.requiresNetworkConnectivity = false
proceso.requiresExternalPower = true   // el sistema lo ejecutara mientras carga

try? BGTaskScheduler.shared.submit(refresco)
try? BGTaskScheduler.shared.submit(proceso)
