# wandres.dev — Spec

Estado: borrador (2026-12-20).

## Objetivo

- Solo una app web.
- Rust + WASM organiza y ofrece las funcionalidades.
- Los ejercicios y el editor corren en el navegador.
- Linux en WASM en el navegador para practicar comandos y estudiar.

## Almacenamiento en el navegador

IndexedDB, SQLite en OPFS, FTS5 y más. Por definir.

## Ejecución de código

Criterio para decidir dónde corre cada lenguaje:

| Dónde | Lenguajes |
| --- | --- |
| Navegador (WASM) | JavaScript, TypeScript, Python, Lua, Ruby, PHP, R, SQL, Scheme / Lisp, Prolog |
| Servidor: pesados en el navegador | C / C++, C#, Java, Go |
| Servidor: sin compilador realista en el navegador | Rust, Swift, Kotlin, Haskell, Zig |

El servidor compila y ejecuta en la cuenta de Cloudflare Workers Paid, con Sandbox o Containers.

Modelo para el servidor (el de Rust Playground): el navegador envía el código, un contenedor aislado lo compila y lo ejecuta, y la salida vuelve al navegador.

## Herramientas de desarrollo

- TypeScript 7.
- Revisión de tipos de los archivos `.astro` con `@astrojs/ts-content-mapper` (`tsc --noEmit --runExternalCode`), en lugar de `astro check`.

## Quizzes y evaluaciones

- Evaluaciones: tests ocultos. Los tests y las respuestas esperadas no llegan al cliente.
- Quizzes: pueden correr en parte en local, o al estilo Advent of Code: se resuelve en local y solo se envía la respuesta, que verifica el servidor.

## Linux en el navegador

Linux en WASM para practicar comandos y estudiar. Tecnología por definir.

## Infraestructura disponible

- Cloudflare (Workers Paid).
- AWS.
- Claude Platform.

Qué hace cada una: por definir.

## Almacenamiento del código (propuesta)

El código tiene dos dueños: el autor (ejercicios, tests, soluciones de referencia, plantillas de proyectos) y el usuario (respuestas, borradores, proyectos).

### Código del autor

- Fuente de verdad: un repo Git. Se revisa por PR; el CI valida que la solución pasa y que las soluciones equivocadas fallan.
- El build arma paquetes inmutables por versión de ejercicio, identificados por su hash. Los paquetes van a R2 y se sirven por CDN; el catálogo de versiones va a D1 (control plane).
- Tests ocultos y soluciones de referencia: en un repo privado y en un bucket de R2 privado que solo lee el servicio de ejecución.

### Código del usuario

- Local-first: los archivos viven en el navegador (SQLite/OPFS).
- Versionado al estilo Git, sin servidor Git: cada archivo es un blob identificado por su hash; cada guardado o envío es un snapshot inmutable (un árbol de hashes).
- Blobs en R2. Metadatos (snapshots, historial, resultado de cada envío) en D1 o Neon.
- Edición en vivo y colaboración por CRDT en un Durable Object, con snapshots periódicos a R2.

### Dónde va cada cosa

| Opción | Para qué sí | Para qué no |
| --- | --- | --- |
| Repo Git (GitHub/GitLab) | Contenido del autor: ejercicios, tests, plantillas | Respuestas de los usuarios |
| Base de datos (D1/Neon) | Metadatos, índices, historial, resultados | Los archivos en sí |
| R2 | Blobs de código, paquetes de ejercicios, snapshots, imágenes de la VM, runtimes WASM | — |
| S3 | Respaldo fuera de Cloudflare | Almacenamiento principal |
| Un repo de GitHub por usuario | Exportación opcional | Almacenamiento principal |

## Servicios de infraestructura (propuesta)

### Cloudflare

| Servicio | Para qué |
| --- | --- |
| Workers (static assets) | Servir el sitio de Astro |
| Workers | API y control plane |
| D1 | Control plane: catálogo, cuentas, permisos y planes, feature flags |
| Durable Objects | Sync por usuario, salas de colaboración, relay de red para las VMs |
| R2 | Paquetes, blobs, snapshots, imágenes de VM, runtimes |
| Containers / Sandbox | Ejecutar los lenguajes que van al servidor |
| Queues | Trabajos asíncronos: corrección, cálculos pesados, webhooks |
| Hyperdrive | Conectar los Workers con Neon Postgres |
| AI Gateway | Delante de Claude Platform: logs, límites y caché |
| Turnstile + Rate Limiting + WAF | Proteger la ejecución de código y la IA contra abuso |
| Analytics Engine | Métricas |
| Email (envío) | Correos transaccionales, magic links |

### Neon Postgres

Datos agregados y consultas relacionales pesadas (por ejemplo, la dificultad calibrada).

### AWS

- Respaldo de R2 y D1 fuera de Cloudflare (S3).
- Ejecución pesada si Containers se queda corto (ECS/Fargate).

## Pagos (propuesta)

- Stripe: Checkout, suscripciones y portal de facturación. Los webhooks llegan a un Worker, que actualiza en D1 qué features tiene cada usuario.
- Alternativa: un merchant of record (Paddle, Lemon Squeezy), que cobra a su nombre y se encarga de los impuestos de cada país.
- Depende del país desde donde se factura.

## Integración con GitHub y GitLab (propuesta)

- Login con GitHub y GitLab (OAuth).
- GitHub App y app OAuth de GitLab: exportar un proyecto al repo del usuario e importar un repo como proyecto.
- El CI del repo de ejercicios publica los paquetes en R2 y el catálogo en D1.
- Git dentro de la VM: local primero; el push a GitHub desde la VM, después.

## Features propuestas

Propuestas, sin decidir. **Rust**: si el motor va en Rust/WASM. **Datos**: dónde viven: *local* (solo en el navegador), *sync* (local y sincronizado) o *servidor*.

### Estudio y contenido

| Feature | Rust | Datos |
| --- | --- | --- |
| Cursos, rutas y lecciones en MDX | No (Astro) | Servidor (build) |
| Búsqueda instantánea y offline en todo el contenido | Sí | Local |
| Paleta de comandos con búsqueda difusa (ir a lección, concepto, ejercicio) | Sí | Local |
| Mapa de conceptos con prerrequisitos (grafo navegable) | Sí (grafo y layout) | Servidor (build) |
| Resaltados y anotaciones sobre las lecciones | No | Sync |
| Notas enlazadas a conceptos, con backlinks | Parcial (índice y enlaces) | Sync |

### Repaso y progreso

| Feature | Rust | Datos |
| --- | --- | --- |
| Repetición espaciada FSRS (`fsrs-rs`) | Sí | Sync |
| Ajuste de los parámetros FSRS de cada usuario en su navegador | Sí | Sync |
| Dominio por concepto y "qué estudiar ahora" | Sí | Sync |
| Estadísticas, rachas, mapa de actividad | Parcial | Sync |
| Opciones y configuración | Parcial | Sync |
| FSRS sobre ejercicios y diagramas, no solo tarjetas: volver a resolver o volver a dibujar | Sí | Sync |
| Curva del olvido visible: qué conceptos se están perdiendo y cuándo | Sí | Sync |

### Práctica

| Feature | Rust | Datos |
| --- | --- | --- |
| Editor con ejecución según el criterio de esta spec (WASM o servidor) | Parcial | Sync (borradores) |
| Tests con feedback y diff de la salida | Parcial | Sync (intentos) |
| Linux en el navegador con ejercicios de comandos verificados | Parcial (núcleo del emulador) | Local (snapshots) |
| Sandbox de SQL con datasets locales y `EXPLAIN` visual | Parcial | Local |
| Visualizador paso a paso de algoritmos y estructuras de datos | Sí (traza), render en three.js/motion | Local |
| Contraejemplo mínimo: pruebas basadas en propiedades sobre la solución del alumno, con la entrada más pequeña que la rompe | Sí | Local |
| Mutation testing: mutar soluciones correctas para ver si los tests del alumno detectan los bugs | Sí | Local |
| Laboratorio de complejidad: correr el código con n creciente, graficar el tiempo y estimar su orden | Sí | Local |
| Variantes paramétricas de un ejercicio a partir de una semilla | Sí | Local |
| Depurador con viaje en el tiempo para los lenguajes WASM: pila, heap y variables paso a paso | Parcial | Local |

### Linux en el navegador

| Feature | Rust | Datos |
| --- | --- | --- |
| Misiones verificadas por estado: un checker dentro de la VM revisa archivos, permisos, procesos y servicios | No | Local |
| Laboratorios de troubleshooting: la VM arranca rota (disco lleno, servicio caído, permisos mal) y hay que arreglarla | No | Local |
| Snapshots: reiniciar el ejercicio y guardar `$HOME` en OPFS | Parcial | Local |
| Explicar un comando: un parser de shell desarma la línea y explica cada parte | Sí | Local |
| Visualizar árbol de archivos, procesos, pipes y permisos con el motor de isometrías | Sí | Local |
| Grabar y reproducir sesiones de terminal | Parcial | Sync |
| Git real dentro de la VM, con el DAG de `.git` dibujado en vivo | Parcial (DAG) | Local |
| Laboratorios de redes entre VMs, con un Durable Object de relay por WebSocket (si el emulador admite red; v86 lo hace así) | No | Servidor (Durable Objects) |

### Simuladores y laboratorios

Rust corre la simulación de forma determinista; three.js o motion.dev la muestran.

| Feature | Rust | Datos |
| --- | --- | --- |
| Arquitecturas isométricas con tráfico animado | Sí | Local |
| Sistemas operativos: scheduler, memoria virtual, caché | Sí | Local |
| Redes: TCP, pérdida de paquetes, latencia | Sí | Local |
| Bases de datos: B-tree, índices, transacciones | Sí | Local |
| Sistemas distribuidos: Raft, particiones, consistencia | Sí | Local |
| Sistemas distribuidos con inyección de fallos y verificador de linealizabilidad | Sí | Local |
| Internals de bases de datos: WAL, LSM-tree, planes de consulta | Sí | Local |
| CPU / ensamblador: emulador RISC-V paso a paso, con registros, memoria y pipeline | Sí | Local |
| Autómatas y regex: regex → NFA → DFA, con el match animado | Sí | Local |
| Compiladores: tokens, AST e IR de un lenguaje pequeño; escribir un intérprete propio | Sí | Local |
| Concurrencia: scheduler determinista que explora entrelazados y muestra carreras y deadlocks | Sí | Local |
| Números: IEEE-754, complemento a dos, operaciones bit a bit | Sí | Local |

### Whiteboarding de software engineering (Rust + Solid 2.0)

| Feature | Rust | Datos |
| --- | --- | --- |
| Primitivas con significado: servicio, base de datos, cola, caché, balanceador, cliente, cada una con propiedades | Sí (modelo) | Sync |
| Tipos de diagrama: C4, secuencia, ERD, máquinas de estado, flujo de datos, despliegue | Sí | Sync |
| Auto-layout de grafos | Sí | — |
| Lint del diseño: puntos únicos de falla, caché sin invalidación, etc. | Sí | — |
| Estimaciones automáticas: QPS, almacenamiento, ancho de banda | Sí | — |
| Simular el diagrama: inyectar carga y fallos, ver cuellos de botella (con el motor de isometrías) | Sí | Local |
| Diagrama como código, en las dos direcciones (texto ↔ diagrama) | Sí (parser) | Sync |
| Historial y viaje en el tiempo | Sí (CRDT) | Sync |
| Colaboración en tiempo real | Sí (CRDT) | Sync (Durable Objects) |
| Ejercicios de system design con rúbrica | Parcial | Sync |
| Repaso de diagramas: dibujar de memoria y comparar con la referencia por diff estructural de grafos; entra en el FSRS | Sí | Sync |
| Descripción en texto del diagrama, generada desde el modelo, para lectores de pantalla | Sí | — |
| Widgets embebibles: un diagrama o un simulador publicado como componente para otras páginas | Parcial | Servidor |

### IA (Claude Platform, siempre desde el servidor)

| Feature | Rust | Datos |
| --- | --- | --- |
| Tutor socrático por lección | No | Servidor |
| Pistas graduales en ejercicios, sin dar la solución | No | Servidor |
| Revisión del código de un ejercicio | No | Servidor |
| Entrevistador o revisor de diseños del whiteboard | No | Servidor |
| Simulacro de entrevista con tiempo (coding y system design), con evaluación al final | No | Servidor |

### Colaboración (CRDT + Durable Objects)

| Feature | Rust | Datos |
| --- | --- | --- |
| Programación en pareja sobre el mismo editor | Sí (CRDT) | Sync (Durable Objects) |
| Salas de estudio | Parcial | Sync (Durable Objects) |
| Comentarios de un mentor sobre código o diagramas | No | Sync |

### Datos agregados (Neon)

| Feature | Rust | Datos |
| --- | --- | --- |
| Dificultad calibrada de cada ejercicio con los intentos de todos, anonimizados | No | Servidor (Neon) |

### Plataforma (control plane y data plane)

| Feature | Rust | Datos |
| --- | --- | --- |
| Cuenta y sincronización entre dispositivos | Parcial (motor de sync) | Sync |
| Todo funciona offline e instalable como PWA | No | Local |
| Exportar e importar todos tus datos | Sí | Local |
| Migraciones del esquema local entre versiones | Sí | Local |
| Catálogo de contenido versionado | No | Servidor (control plane) |
| Feature flags y configuración remota | No | Servidor (control plane) |

### Lo que Rust/WASM abre

- Ajustar FSRS con todo el historial del usuario, en su dispositivo y sin servidor.
- Simulaciones deterministas pesadas a 60 fps, con la misma semilla siempre dando el mismo resultado.
- Layout de grafos grandes (mapa de conceptos, diagramas) sin trabar la página.
- CRDT en Rust (Loro, Yrs, Automerge compilan a WASM) para el whiteboard y el sync.
- El mismo código en el navegador y en el servidor.

## Pendiente

- Almacenamiento: qué guarda IndexedDB, qué guarda SQLite en OPFS, uso de FTS5.
- Linux en el navegador: tecnología.
- Servidor de ejecución: Sandbox o Containers.
- Uso de AWS y de Claude Platform.
- Evaluaciones en lenguajes que corren en WASM: cómo se corrigen sin enviar los tests ni las respuestas al cliente.
- Pagos: proveedor, según el país desde donde se factura.
