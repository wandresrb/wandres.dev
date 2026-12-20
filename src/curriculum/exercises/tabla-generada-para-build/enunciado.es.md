# Una tabla generada en la máquina de build

Este proyecto calcula CRC-32 con una tabla de 256 números. La tabla no está escrita a mano: la produce un programa, `generador/genera_tabla.cpp`, que se llama así:

```text
genera_tabla <entradas> <archivo de salida>
```

`session.cpp` incluye el resultado, `tabla_crc.hpp`, que todavía no existe. Por eso el proyecto no compila con el `meson.build` inicial.

Edita solo `meson.build` para que:

1. **El generador se compile para la máquina que hace el build.** Se llama `generador`. Debe seguir sirviendo el día que alguien compile este proyecto para otra máquina.
2. **El número de entradas salga de un archivo de máquina.** Léelo de la propiedad `entradas_tabla`. Sin archivo de máquina, como aquí, vale 256.
3. **`tabla_crc.hpp` se genere durante el build**, en la carpeta de build, y `session` dependa de ese archivo generado.
4. **Exista el ejecutable `session`** en la raíz de `build/`.
5. **Se registre una prueba llamada `crc-conocido`** que corra `session --prueba`, solo si los binarios de la máquina anfitriona se pueden ejecutar aquí.

El programa responde a una operación por línea:

| Operación | Respuesta |
|---|---|
| `crc texto` | el CRC-32 de `texto`, en hexadecimal |
| `entradas` | cuántas entradas tiene la tabla |
| `generador` | para qué máquina declara `meson.build` el objetivo `generador`: `build` o `host` |
| `pruebas` | cuántas pruebas llamadas `crc-conocido` declara el proyecto |
