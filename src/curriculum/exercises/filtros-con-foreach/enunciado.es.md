# Filtros activos con un bucle

`filtros/meson.build` define un diccionario con los filtros que existen y si están activos:

```meson
filtros = {'mayusculas': true, 'espejo': true, 'doble': false, 'rot13': true}
```

Ese archivo es fijo. Escribe el `meson.build` de la raíz para que:

1. Entre en la carpeta con `subdir('filtros')`, antes de usar la variable.
2. Recorra el diccionario con `foreach`.
3. Por cada filtro activo, añada su archivo, `filtros/<nombre>.cpp`, a las fuentes, y añada la bandera `-DCON_<nombre>`.
4. Declare el ejecutable `session`, en la raíz, con `session.cpp`, esas fuentes y esas banderas en `cpp_args`.

Un filtro inactivo no se compila, ni recibe bandera.

Recuerda lo que viste: los arrays no cambian, así que se acumulan con `+=`, y una cadena con formato necesita la `f`.

| Operación | Respuesta |
|---|---|
| `activos` | los filtros compilados, en orden alfabético |
| `filtra espejo hola` | `aloh` |
| `filtra mayusculas hola` | `HOLA` |
| `filtra rot13 hola` | `ubyn` |
| `filtra doble hola` | `no-compilado`, porque está inactivo |

Solo cambias el `meson.build` de la raíz.
