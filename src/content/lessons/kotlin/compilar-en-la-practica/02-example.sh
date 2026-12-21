# Lo minimo util: un jar autocontenido.
kotlinc Main.kt -include-runtime -d app.jar

# Lo que de verdad usa un proyecto serio.
kotlinc src/ \
  -d build/classes \
  -jvm-target 21 \
  -module-name dominio \
  -Werror \
  -progressive \
  -opt-in kotlin.time.ExperimentalTime
