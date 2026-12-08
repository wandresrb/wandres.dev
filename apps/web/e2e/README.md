# Pruebas de navegador

Playwright contra el build estático real (`dist/client`), para que la CSP de cada página aplique como en producción. No hay dev server: `e2e/servidor.ts` sirve la carpeta, y la corrida falla si no hay build.

```sh
bun run build                       # una vez, o tras cambiar código
bun run test:e2e                    # las clases que tocan tus cambios frente a origin/main
bun run test:e2e --tema meson/ninja # una clase (repetible o con comas)
bun run test:e2e --ruta meson       # una ruta entera
bun run test:e2e --todas            # la corrida completa: no es la de cada PR
bun run test:e2e --pr               # la ligera del CI: tope de dos clases, solo a 375 px
```

Sin opciones corre `--cambios`: mapea los archivos cambiados a clases (`src/content/<ruta>/temas/<tema>/`, o la `Escena*` que el `tema.mdx` usa) y, si el cambio es de infraestructura de clases (`StudyClaseReader`, `clase-control`, `comun.tsx`…), una clase por ruta. Si nada toca una clase, recorre Meson.

La Mac tiene 16 GB: un solo worker y un solo navegador. Lánzalo por `pesado.sh` si hay otras sesiones activas.

## Qué prueba el recorrido (`clases.e2e.ts`, `clase.ts`)

Abre el primer paso de la clase y avanza con `Siguiente` hasta el último, a 375 y a 1440 px, con `prefers-reduced-motion`. Falla ante:

- errores de consola, excepciones, peticiones fallidas o HTTP ≥ 400;
- bloqueos de la CSP (`securitypolicyviolation`);
- scroll horizontal de la página o de una escena;
- una escena que no se hidrata en 12 s;
- `Siguiente` que salta una escena o un paso, o una escena que no cambia al avanzar;
- la clase que retrocede sola, o un `Siguiente` apagado que nada libera.

Las islas de servidor (`/_server-islands/`, el estado de práctica de la cuenta) necesitan el Worker, que el build estático no corre: quedan con su fallback y sus 404 no cuentan.

## Predicciones y ejercicios

Una predicción deja `Siguiente` apagado hasta que se responde. El producto no marca cuál es la respuesta, y la prueba tampoco la conoce: **prueba las respuestas cerradas una a una hasta que la barra se libera**. Orden: las respuestas de la escena (`.meson-respuestas`, `[data-opcion]`), `fieldset`, grupos de radios, y por último cualquier control de la escena. Las escenas de «toca lo que…» (piezas con `aria-pressed` y un `Comprobar`) se resuelven probando subconjuntos de menor a mayor. Los clics van por evento: esperar a que cada botón sea clicable tardaría minutos.

Un ejercicio (`Comprobar` en la barra) se responde con la primera opción, un 1 o la primera pieza: acierte o falle, la barra sigue.

Una predicción que no cabe en esos patrones aparece como `el recorrido se detiene: «Siguiente» sigue apagado` con el paso y la escena. Eso es una forma nueva que añadir a `responderPrediccion`, o un bloqueo real: se mira la captura en `test-results/`.
