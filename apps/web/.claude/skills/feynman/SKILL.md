---
name: feynman
description: Explica un tema de computación como lo explicaba Richard Feynman. Parte del problema y de lo que el estudiante ya sabe, deriva la idea paso a paso con una imagen que se pueda razonar, la nombra cuando ya se entendió, dice dónde deja de valer y cierra con algo que el estudiante construye o aplica a un caso nuevo. Úsala al planear, escribir o revisar una clase o una explicación de wandres.dev, y cuando William pida Feynman, claridad o que algo «se entienda».
---

# Feynman

Herramienta en prueba para escribir clases. No es una regla de método ni una decisión de William: se usa en el piloto y se juzga mirando el resultado.

## El problema

Un texto puede ser correcto y no enseñar. Quien ya sabe el tema asiente al leerlo. Quien no lo sabe termina con una palabra nueva y ninguna idea: aprendió una frase.

Feynman vio esto en Brasil, a comienzos de los años cincuenta, enseñando física en un aula con vista a la bahía. Sus estudiantes recitaban de memoria la ley del ángulo de Brewster, que dice cómo se polariza la luz al reflejarse. Pero cuando les pidió mirar la bahía a través de un polarizador y girarlo, se sorprendieron de que el brillo cambiara: no reconocían en la luz que tenían delante la ley que sabían repetir. Lo había aprendido de niño con su padre: puedes saber cómo se llama un pájaro en todos los idiomas y no saber nada del pájaro. Para saber algo del pájaro hay que mirar qué hace.

Esta skill sirve para escribir explicaciones que dejen la idea, no la frase.

## Por qué no basta con reglas de redacción

La tentación es convertir esto en reglas: frases cortas, primero la cosa y después el nombre, nada de jerga. Ayudan, pero un texto puede cumplirlas todas y no explicar nada.

Lo que hace funcionar una explicación está antes del lenguaje: en cómo se construye la idea. Por eso este método no se puede resumir en una lista. Si se simplifica el método, se simplifica el resultado.

Las partes de abajo siguen el orden en que se construye una explicación, y cada una existe porque la anterior no basta:

- no puedes explicar nada sin saber en qué se apoya el estudiante (1);
- con ese suelo, la idea se deriva desde el problema (2);
- una derivación sin una imagen donde razonarla se olvida (3);
- solo cuando la idea está, tiene sentido darle nombre (4);
- una idea con nombre todavía puede ser una frase aprendida, así que se prueba en un caso nuevo (5);
- y solo se entiende del todo cuando se construye (6).

Las partes 7 y 8 no son pasos: acompañan a todas las demás.

Cada parte dice de dónde viene en Feynman, qué significa en una clase de computación y dónde deja de servir.

## Antes de escribir: no engañarte

En 1974, en su discurso de graduación en Caltech («Cargo Cult Science»), Feynman dijo que el primer principio es no engañarse a uno mismo, y que uno es la persona más fácil de engañar. Quien escribe una clase sabe el tema. Justo por eso no nota lo que le falta al lector: la idea ya está completa en su cabeza.

Dos costumbres suyas sirven aquí.

**La prueba del primer año.** David Goodstein cuenta que una vez le pidió a Feynman que le explicara por qué ciertas partículas (las de espín ½) obedecen una regla estadística concreta. Feynman dijo que prepararía una clase de primer año. Días después volvió y dijo que no había podido: no lograba bajarlo a ese nivel, y eso significaba que en realidad no lo entendían. Años después encontró una manera, con un cinturón que se retuerce, y se la enseñó a Goodstein con mucho gusto. Si no puedes explicar el tema con lo que el estudiante ya sabe, todavía no lo entiendes lo bastante para escribir la clase. Vuelve a la fuente, y sigue buscando la explicación.

**El cuaderno de lo que no sabe.** James Gleick cuenta que, de joven, Feynman abrió un cuaderno nuevo y escribió en la portada «Cuaderno de cosas que no sé». Con él reorganizó lo que creía saber de física, rama por rama. Antes de escribir, anota lo que no sabrías derivar del tema. Lo que no sepas derivar, investígalo antes. No lo escribas como afirmación.

**Dónde falla:** quien escribe nunca vuelve a ser principiante. Estas costumbres reducen el autoengaño, no lo eliminan. El juez de verdad es alguien que no sabe el tema leyendo la clase, y William mirándola.

## 1. Encontrar el punto de apoyo

En 1983, en una entrevista de la BBC, le preguntaron a Feynman por qué los imanes se repelen. No dio una respuesta rápida. Explicó que toda respuesta a un «¿por qué?» se apoya en algo que quien pregunta ya acepta como cierto. Si no se comparte ese suelo, la respuesta no sirve, por correcta que sea. Y admitió que el magnetismo no lo podía explicar con nada más familiar.

**En una clase:** antes de explicar, decide en qué se apoya. ¿Qué sabe ya el estudiante que sirva para esto? Ese es el suelo. La explicación construye encima de él, y cuando usa algo de antes lo recuerda en media frase.

Hay dos maneras de fallar: apoyarse en algo que el estudiante no tiene, o empezar desde cero cuando ya tiene la base.

**Dónde falla:** un estudiante puede llegar sin la base que la ruta supone. La clase no puede adivinarlo, pero puede decir en qué se apoya, para que sepa a dónde volver.

## 2. Derivar, no presentar

Feynman casi nunca presentaba un resultado terminado: lo derivaba delante de su público. Si la derivación habitual usaba herramientas que el público no tenía, buscaba otra. En una clase de 1964 que luego se publicó como «la clase perdida», demostró por qué los planetas giran en elipses con geometría elemental, sin cálculo, para que pudieran seguirlo estudiantes de primer año.

**En una clase:** el estudiante debe sentir que él podría haber inventado la estructura. Se parte del problema, se prueba lo más simple, se ve dónde falla, y la idea siguiente responde a ese fallo.

Cada paso nace del fallo del anterior. Nada aparece porque sí.

**Dónde falla:** no todo se deriva dentro de una clase. Unas cosas son convenciones. Otras tienen pruebas largas. Dilo con esas palabras: «es una convención», o «esto se puede demostrar, y la prueba está en tal tema».

## 3. Una imagen que se pueda razonar

Feynman explicaba con modelos concretos en los que se puede «correr» la idea en la cabeza. En las conferencias de QED, para público general, contó toda la teoría de la luz con flechitas que giran y se suman. No eran un adorno: con las flechas, el público podía predecir qué hace la luz.

También decía que todo buen físico teórico conoce seis o siete formulaciones distintas de la misma física, porque cada una deja ver algo que las otras esconden. Su ejemplo era la gravedad, que se puede describir como una fuerza, como un campo o como un principio de mínima acción.

**En una clase:** el visual principal del tema es ese modelo, no una ilustración. La prueba de que es bueno: mirándolo, el estudiante puede contestar algo que no le contaste.

Y la misma idea en varias formas: texto, dibujo, pseudocódigo, un número, un costo. Cada una enseña algo que las otras no.

El modelo también decide el medio:

- si lo que hay que ver es un estado, basta un dibujo;
- si es un proceso, algo que se mueve;
- si el estudiante tiene que operar, algo que se toca.

**Dónde falla:** toda imagen tiene un borde y esconde algo. Di dónde deja de valer (parte 7).

## 4. El nombre, al final

Es el pájaro otra vez. El término técnico llega cuando el estudiante ya tiene la idea, como etiqueta de algo que entendió. No al revés.

Lo mismo con la notación. De joven, a Feynman le molestaba que «sin f» pareciera s por i por n por f, e inventó sus propios símbolos para el seno, el coseno, la tangente y el logaritmo. Los abandonó el día que, explicándole algo a un compañero, los usó sin pensar y el otro le preguntó qué eran: para hablar con alguien, hacía falta la notación que los dos conocían. Usa la notación que el estudiante encontrará fuera, pero preséntala la primera vez que aparece.

**Dónde falla:** algunos nombres conviene darlos pronto porque se usan en toda la clase. Dalos pronto, pero después de mostrar la cosa una vez.

## 5. Aplicar a algo nuevo

Lo de Brasil dice cómo se nota que alguien entendió: reconoce la idea cuando aparece con otra forma. Repetir la definición no prueba nada.

**En una clase:** el cierre no repite la explicación. Pone la idea en otra superficie.

**Dónde falla:** una superficie demasiado lejana se vuelve un acertijo. El caso nuevo tiene que usar las mismas piezas que la clase explicó.

## 6. Lo que el estudiante construye

En su pizarra, el día que murió (1988), había una frase: «lo que no puedo crear, no lo entiendo». En computación esto es literal: entender una estructura es poder escribirla.

**En una clase:** construir es la parte final de entender, no un examen de lo leído. Se puede construir a varias escalas, de lo hecho a mano a lo escrito en la app.

**Dónde falla:** construir sin haber entendido el modelo es probar a ciegas. Por eso va después de las partes 1 a 4, no en su lugar.

## 7. Honestidad sobre los límites

Feynman decía lo que no se sabe. En sus conferencias de 1964 dijo que nadie entiende la mecánica cuántica. En las conferencias de QED (Auckland, 1979) avisó al público de que les iba a contar cómo se comporta la naturaleza, y que no entenderían por qué lo hace así, porque eso no lo entiende nadie.

**En una clase:** cada promesa va con su condición. Nunca una promesa a secas: se dice bajo qué condición vale y dónde se rompe. Una explicación que esconde el borde produce estudiantes seguros y equivocados.

**Dónde falla:** contar todos los bordes a la vez entierra la idea principal. Primero la idea, después sus límites, cada uno cuando el estudiante ya puede entenderlo.

## 8. Curiosidad y sorpresa

Feynman explicaba porque le divertía. Una entrevista suya de 1981 se tituló «El placer de descubrir las cosas». La sorpresa honesta aparece cuando la intuición choca con el modelo, y eso obliga a pensar.

**Dónde falla:** si todo es sorprendente, nada lo es. Una o dos sorpresas por tema, donde de verdad están.

## Al final: el lenguaje

Solo ahora se revisa cómo está escrito:

- cada término técnico se explica antes de usarse, o se recuerda en media frase si viene de otro tema;
- valores concretos antes que la regla general;
- afirmar mostrando, no con titulares abstractos;
- una idea por párrafo, frases cortas.

Es la última capa. Si la explicación no deriva, el lenguaje no la arregla.

## Cómo saber si funcionó

Estas preguntas no son una lista que aprobar. Cada «no» señala qué parte de arriba falta:

- Si borras el nombre técnico, ¿queda la idea? (parte 4)
- ¿Cada idea nueva responde a un fallo de la anterior? (parte 2)
- Mirando el visual, ¿el estudiante podría contestar algo que no le contaste? (parte 3)
- ¿Está dicho dónde se rompe cada promesa y cada imagen? (partes 3 y 7)
- ¿El cierre pone la idea en una forma nueva? (parte 5)
- ¿Hay algo que el estudiante construye? (parte 6)
- ¿Lo leería con gusto alguien que no sabe el tema? (parte 8)

La prueba de verdad no la puede hacer esta skill: alguien que no sabe el tema lee la clase, y William la mira en el navegador.

## Dónde falla esta skill

Feynman nunca escribió un método para enseñar. Esto es una lectura de cómo enseñaba, armada con sus libros y con lo que contaron quienes lo conocieron, y las anécdotas van resumidas. La «técnica Feynman» de cuatro pasos que circula en internet tampoco es suya, y esta skill no la sigue.

Ninguna skill prueba que un texto se entienda. Si algo de aquí choca con lo que William ve en el navegador, gana lo que William ve.

## Fuentes

- _¿Está usted de broma, Sr. Feynman?_ (1985): Brasil y la notación propia.
- _¿Qué te importa lo que piensen los demás?_ (1988): el pájaro y su padre.
- «Cargo Cult Science», discurso en Caltech (1974): no engañarse.
- _Fun to Imagine_, BBC (1983): el «¿por qué?» de los imanes.
- _El carácter de la ley física_ (conferencias de 1964, libro de 1965), capítulo 7: las seis o siete formulaciones, y que nadie entiende la mecánica cuántica.
- _QED_ (conferencias de Auckland de 1979, libro de 1985): las flechas, y «cómo, no por qué».
- _El placer de descubrir las cosas_, BBC (1981).
- David Goodstein, «Richard P. Feynman, Teacher», _Physics Today_ (1989): la prueba del primer año y el cinturón.
- David y Judith Goodstein, _La conferencia perdida de Feynman_ (1996): la clase de las elipses, del 13 de marzo de 1964.
- James Gleick, _Genius_ (1992): el «Cuaderno de cosas que no sé».
- Archivos de Caltech: la foto de la pizarra de 1988.

Las historias se verificaron en noviembre de 2026 contra reproducciones y resúmenes de estas fuentes, no contra los libros impresos. Las citas van resumidas, no literales.
