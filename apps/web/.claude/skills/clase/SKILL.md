---
name: clase
description: Diseña, escribe o revisa una clase de una ruta de wandres.dev. Ordena la clase para que primero enseñe, elige el medio de cada concepto (texto, figura, animación, interacción) según lo que hay que entender, decide si un concepto se estudia o también se practica y en qué etapa y peldaño del modelo de formación (Teoría, Práctica, Práctica controlada, Autonomía por grados), vuelve sobre las ideas con más rigor y no frena al estudiante. El texto se escribe con la skill feynman. Úsala al planear o rehacer una clase o una ruta, al auditar por qué una clase no se puede usar, o cuando William hable de la metodología, de las rutas o de una lección piloto.
---

# Clase

Herramienta en prueba. Junta lo que William ha dicho sobre cómo debe enseñar una clase, para probarlo en lecciones piloto. No es una regla de método ni una decisión cerrada. Si un piloto muestra que algo de aquí no funciona, se cambia esta skill, no la clase para que encaje.

El texto de la clase se escribe con la skill `feynman`. Esta skill decide lo que la rodea: en qué orden van las cosas, qué medio tiene cada concepto, dónde se practica y cómo se mueve el estudiante por la clase.

## Criterios, no plantilla

Esta skill da criterios. No da un inventario de piezas que toda clase tenga que llevar, y ninguna clase es la plantilla de las demás. Dos clases que aplican los mismos criterios pueden quedar muy distintas: una casi toda de texto y comandos, otra en torno a una animación, otra en torno a un problema en la app.

- **Cada clase sale de su propio concepto:** del problema que resuelve y de lo que el estudiante ya sabe. No copies la apertura, la estructura ni los recursos de otra clase. Una clase ya escrita sirve para ver cómo se aplicaron los criterios, no para repetir su forma.
- **Si el tema pide algo que aquí no aparece,** como otro tipo de interactividad, un componente, una herramienta o una forma de texto, evalúalo y propónlo. Di qué problema de comprensión resuelve.

## Antes de planear

1. **Lee la clase y sus vecinas.** Lee la clase entera, la anterior y la siguiente de la ruta. Lo que el estudiante ya vio es tu punto de apoyo. Lo que viene después te dice qué tiene que quedar firme.
2. **Escribe en una línea qué podrá hacer el estudiante al terminar.** Tiene que ser algo que haga, no algo que «conozca».
3. **Haz la lista de conceptos en orden.** Cada concepto es lo que se puede explicar y practicar de una vez. Si dos ideas solo se entienden juntas, son un concepto. Si una necesita su propio ejemplo, es otro.
4. **Para cada concepto, anota tres cosas:** cómo se explica, con qué medio, y si se queda en Teoría o llega a Práctica (en qué peldaño y dónde). Ese plan se lo puedes mostrar a William antes de escribir.

## 1. Primero se enseña

La clase enseña antes de preguntar. Para cada concepto, el estudiante recibe primero qué es, por qué funciona, para qué sirve y cómo pensarlo. Después lo usa.

- **No se abre con una pregunta que se califica.** Una pregunta abierta sí puede abrir, si el texto la contesta enseguida. Una pregunta con opciones y botón de «Comprobar» antes de explicar es un examen sobre lo que todavía no se enseñó.
- **La explicación vive en el texto.** Prueba: si quitas la escena, el paso todavía tiene que explicar. Lo visual muestra lo que el texto dice. No lo reemplaza.
- **Un paso puede ser solo texto.** Si un concepto se entiende leyendo, no le hace falta interacción.
- **Como si lo viera por primera vez.** No supongas nada que la ruta no haya enseñado ni que el estudiante no traiga como prerrequisito declarado. Si la clase usa algo que el estudiante quizá nunca vio, como un término, un fenómeno o el mensaje de una herramienta, primero explica qué es y después lo usa.
- **Comparar con otro lenguaje o herramienta, solo si aclara.** Un contraste sirve cuando hace ver el concepto. No es una fórmula para abrir una clase.

## 2. El texto, con feynman

Usa la skill `feynman` para escribir cada explicación: el punto de apoyo, derivar en lugar de presentar, la imagen que se puede razonar, el nombre al final, los límites. Esta skill no repite ese método. Solo recuerda tres fallos comunes:

- el código aparece antes de que el estudiante sepa qué problema resuelve;
- un término se explicó en otra clase, pero aquí no se recuerda en media frase;
- la idea se cuenta como hecho sin que el estudiante vea por qué tiene que ser así.

## 3. El medio sale de lo que hay que entender

Primero piensa qué tiene que ver el estudiante. Después eliges con qué. La tecnología se elige al final.

Hazte estas preguntas para cada concepto:

- **¿Se entiende leyendo?** Una definición, un argumento o una comparación corta van en texto. Una comparación de varias cosas puede ir en una tabla.
- **¿Hay algo que cambia con el tiempo?** Lo que cambia se entiende mejor viéndolo moverse: una animación que el estudiante puede pausar o avanzar paso a paso.
- **¿Hay una forma en el espacio?** Lo que tiene forma se entiende mejor dibujado que descrito: una figura.
- **¿Hay un número que crece?** Va en una gráfica o una tabla con valores reales.
- **¿El estudiante descubre algo si lo toca?** Solo entonces va una interacción: cuando cambiar algo con sus manos le muestra una relación que el texto no puede mostrar igual de bien. Una interacción que solo repite el texto sobra.
- **¿Hay código?** Va corto, después de explicar la idea, y con lo que pasa línea a línea si no es obvio.

Herramientas que hay, sin obligación de usarlas: SVG a mano o con la skill `anatomy`, motion, GSAP, three.js, ECharts y Remotion. Si una clase solo necesita texto, es una clase de texto. Para un tema muy complejo, como lo que pasa en la memoria, en la concurrencia o en lo que no se ve leyendo el código, vale una herramienta más potente: `anatomy`, three.js o GSAP más elaborado.

**Equilibrio.** Una clase mezcla texto, código, comandos, figuras o animación y práctica según lo que pide cada concepto. No queda toda en texto cuando algo cuesta verse. Tampoco toda interactiva: una clase que cambia el texto, el código y la práctica real por interacción enseña menos.

Antes de crear un componente, busca si uno que ya existe lo resuelve. Si creas uno nuevo, que sea porque el que hay no sirve.

La calidad visual es parte de la clase. Una figura confusa, apretada o ilegible en un teléfono enseña mal aunque la idea sea correcta.

## 4. Practicar: según la etapa, no por cada concepto

No todo concepto lleva práctica. Hay partes de una clase que son conceptuales: por qué existe algo, de dónde viene, qué problema resolvió. Esas partes se estudian. Forzarles un ejercicio solo agrega un componente que no enseña.

La práctica no se elige de un catálogo de componentes. Sale del modelo de formación de wandres.dev, que se tomó de la medicina y tiene en cuenta cómo se aprende. Las fuentes están en la wiki de `curriculum`: el informe F (`investigacion/informe-f-las-etapas-del-modelo`) y «Autonomía por grados y examen de ruta» (`curriculo/autonomia-por-grados-y-examen-de-ruta`).

### Las etapas

El modelo tiene cuatro etapas, que vuelven en espiral. Lo que las separa no es el componente. Es quién define el problema, cuánta ayuda hay dentro de la tarea y quién paga el error.

| Etapa                    | Qué hace el estudiante                                                                                                             | Ayuda                                                       | El error                                                          | Dónde ocurre                                              |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------------- | --------------------------------------------------------- |
| **Teoría**               | construye el modelo mental: lee, traza el estado, predice y comprueba lo que predijo, sigue ejemplos resueltos y explica el porqué | explicación y ejemplos resueltos                            | no cuesta nada                                                    | la clase                                                  |
| **Práctica**             | hace la operación aislada, con la tarea y el método dados                                                                          | completa al principio, y se retira                          | no cuesta nada: se repite con otra variante y el feedback explica | la clase web, o la app si hace falta código real          |
| **Práctica controlada**  | resuelve un problema completo, en su máquina y en su lenguaje                                                                      | ninguna dentro de la tarea; el criterio de éxito es público | lo absorbe la plataforma, que diagnostica el concepto             | la app de macOS                                           |
| **Autonomía por grados** | define cada vez más el problema: Aplicar, Elegir, Definir y Proponer                                                               | bajo demanda                                                | es del estudiante                                                 | la app, la integración de unidad y el proyecto de la ruta |

Una sola clase no recorre las cuatro etapas. Casi siempre es Teoría, y a veces algo de Práctica. La práctica controlada y los grados viven en la app, la integración de cada unidad y el proyecto de la ruta. Los cuatro grados los aprobó William el 2026-10-27. El resto del detalle de esta tabla es la propuesta del informe F.

### Predecir no es practicar

Predecir antes de ver, trazar un estado o seguir un ejemplo resuelto son parte de la Teoría. Sirven para construir el modelo mientras se explica. Una pregunta de ese tipo dentro de la explicación no convierte el paso en práctica, y tampoco tiene que calificarse. Lo que pide la sección 1 sigue igual: primero se explica, y la predicción se responde con lo que el texto ya dio.

### Si hay Práctica, en qué peldaño

La investigación sobre cómo se aprende computación respalda un orden (Lister 2004, Xie 2019, PRIMM, problemas de Parsons; evidencia moderada, casi toda en cursos de introducción):

1. **trazar y leer:** qué hace este código, qué estado deja;
2. **completar u ordenar:** líneas dadas, en orden o con huecos;
3. **escribir:** una operación suelta;
4. **resolver con un proceso explícito:** reinterpretar el enunciado, planificar, evaluar.

A eso se suman depurar con un proceso guiado, elegir frente a la alternativa simple y encontrar el error en código ajeno.

Un estudiante que todavía no sabe predecir la salida de un código corto no está listo para escribirlo. Por eso el peldaño sale de lo que la clase ya dio: si el concepto se acaba de explicar, se empieza por trazar o completar, no por escribir.

### Dónde se hace

El lugar sale de la etapa y del peldaño:

- **Trazar, predecir, ordenar y elegir** caben en la clase web.
- **Completar o escribir unas líneas de código** cabe en la web con `EjercicioCodigo` (`src/components/codigo/`). No ejecuta nada: revisa el código con análisis estático, comparándolo con reglas que dicen qué debe aparecer y qué no, y cada regla trae su explicación. Un ejemplo de uso está en `/dev/codigo`, que solo existe en desarrollo. Hoy no guarda progreso.
- **El problema completo, con el compilador y los tests** de verdad, va en la app de macOS.

William decidió el reparto: en la web va lo que se resuelve razonando o con análisis estático del código; lo que necesita compilar, ejecutar o correr tests va en la app, hoy de macOS y después de Linux.

### Cuatro formas de evaluar

1. **Ejercicios simples**, con tests simples.
2. **Pruebas más largas**, del estilo de LeetCode o Advent of Code, que corren en local en la app.
3. **Exámenes** con tests ocultos que corren en un contenedor en Cloudflare, no en la app. Hay uno por unidad.
4. **Proyectos.**

### Cuando hay práctica

- **Practica solo lo que ya se explicó.**
- **La práctica va en el paso que enseña su concepto.** No se junta en un bloque al final de la clase, porque eso obliga a cambiar de contexto. Los proyectos sí pueden ir aparte.
- **La respuesta enseña.** Dice por qué es correcta o incorrecta con el mismo modelo del texto, y nombra el concepto si falla. Un «Correcto» solo no le enseña nada.
- **La ayuda se retira.** Primero un ejemplo resuelto, luego uno a medias y luego uno sin ayuda.
- **Si la práctica es en la app,** la clase dice qué abrir, qué hacer y qué va a ver, y cómo volver.
- **Lo que pasa en la app se reconoce.** Se marca con el mismo lenguaje visual en toda la ruta, que el estudiante aprende a reconocer, y muestra su estado: pendiente, con fallo o logrado. Los comandos que el estudiante corre en su computador se distinguen de los que solo se explican.
- **Variedad.** Una sola forma de ejercicio no cubre los peldaños.

## 5. La espiral

En medicina se forma así: se aprende la ciencia básica, se ve en el paciente y se vuelve a la ciencia con más precisión. En wandres.dev, un concepto vuelve en pasadas de **nivel** creciente (la ontología de `src/curriculum/mapa`, `metodo.nivel`):

1. la pasada enseña el modelo;
2. lo usa en un contexto nuevo;
3. lo muestra en un sistema real.

El nivel es de un concepto. El grado es de una tarea de ingeniero. Son dos ejes distintos.

Para una clase, eso significa:

- **Saber en qué pasada está.** Una clase de nivel 1 construye el modelo. No necesita resolver un sistema real. Una de nivel 3 puede dar el modelo por visto, pero lo recuerda en media frase.
- **Primero la intuición, después el rigor.** El costo exacto, el caso límite o la prueba pueden esperar a otra pasada.
- **Unir teoría y uso real.** Cada idea se conecta con dónde se usa de verdad.
- **Cerrar el círculo.** La clase vuelve al problema con que abrió y lo resuelve con lo que enseñó.
- **Sin releer.** Si no hay contenido nuevo, volver a un concepto no es repetir la Teoría, sino un problema nuevo.
- **Seguir el concepto por todo el currículo.** La clase dice de dónde viene cada concepto y adónde vuelve, también en otras rutas, no solo en la suya. El repaso y el progreso guardado son parte de la espiral.

## 6. No frenar al estudiante

- **Nunca hace falta acertar para avanzar.** Una pregunta se puede saltar, o tiene «Ver respuesta».
- **¿Paginado o scroll?** Depende de la clase. Los pasos paginados sirven cuando cada uno construye sobre el anterior y una escena cambia de estado. Una clase que se lee de corrido va mejor en scroll.
- **El estudiante sabe dónde está.** Sabe cuánto falta, en qué parte de la clase está y que hay una pregunta esperándolo.

Algunas de estas cosas dependen del lector de clases, no del contenido. Si la clase choca con el lector, díselo a William. No lo esquives con trucos en el MDX.

## 7. Lectura

El estudiante va a leer mucho. La página tiene que leerse bien:

- títulos de paso que dicen lo que pasa, no etiquetas;
- párrafos cortos y una idea por párrafo;
- tablas cuando se comparan varias cosas;
- figuras legibles en un teléfono y en una pantalla ancha, en tema claro y oscuro.

El modo lectura (sepia, tipografía tipo O'Reilly) y ampliar o maximizar un visual son trabajo de la app. Mientras no existan, no los imites en el contenido.

## Cómo se hace un piloto

1. **Una clase a la vez.** Se escribe a mano, nunca con un script que reescribe varias.
2. **El plan primero.** Escribe los conceptos en orden, y para cada uno la explicación, el medio y la práctica.
3. **Escribe la clase.** El texto va con `feynman`.
4. **Mírala en el navegador embebido.** Recórrela entera en el ancho de un teléfono y en uno de escritorio. Las clases no se prueban con tests.
5. **William la juzga.** Lo que él marque como fallo se corrige en la clase. Si el fallo viene de algo que dice esta skill, también se corrige aquí.

## Revisar una clase existente

Responde por cada paso:

- ¿Enseña antes de preguntar?
- ¿Supone algo que el estudiante todavía no ha visto?
- ¿Sale de su propio concepto, o copia la forma de otra clase?
- Si quitas la escena, ¿el texto todavía explica?
- ¿La práctica está en el paso que enseña su concepto?
- ¿Lo que va a la app se reconoce y muestra su estado?
- ¿La práctica que hay tiene razón de estar? ¿Está en el peldaño que la clase ya preparó (trazar antes que escribir)?
- ¿Hay ejercicios forzados en partes que solo son conceptuales?
- ¿El medio de cada concepto responde a lo que hay que entender, o solo está ahí porque existe?
- ¿Algo obliga a acertar para seguir?
- ¿El texto pasa la prueba de `feynman`?

Cierra la revisión diciendo si la clase se arregla con ediciones o hay que rehacerla desde el problema.

## Lo que todavía no está probado

- Si el orden trazar → completar → escribir vale fuera de los cursos de introducción a la programación, de donde viene casi toda la evidencia.
- Cuánta Teoría seguida aguanta una clase larga antes de necesitar Práctica.
- Cómo integrar la app en la clase sin romper el hilo: tarjetas con estado, la terminal de la app o comandos que corren desde el bloque. William todavía no decide si los comandos van ligados a la clase o sueltos.
- Si las reglas literales del editor web alcanzan para los peldaños de completar y escribir, o si hace falta mirar la estructura del código.
- Cuándo conviene paginado y cuándo scroll. Hasta ahora es intuición, no se ha comparado.
- Si medir la complejidad cognitiva de un tema antes de escribirlo ayuda a decidir cuántos conceptos y vueltas de espiral necesita. Es una idea de William, no una decisión.
