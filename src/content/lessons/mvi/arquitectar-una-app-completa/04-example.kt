// settings.gradle.kts — el mapa entero del proyecto en una lectura
include(":app")                 // ensambla, inyecta y declara la navegacion
include(":core:designsystem")   // tema y componentes visuales sin logica
include(":core:common")         // resultados, dispatchers, utilidades
include(":core:domain")         // Kotlin puro: modelos, reglas, interfaces
include(":core:data")           // implementaciones de repositorio
include(":core:network", ":core:database")
include(":feature:perfil")      // estado, intents, reducer, container, pantallas
include(":feature:pedidos")
