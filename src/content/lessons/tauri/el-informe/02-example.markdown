### Sin política de contenido · urgente

**Dónde** — tauri.conf.json, app.security.csp

**Qué pasa** — La clave está desactivada. Cualquier código que corra en la
webview puede hacer peticiones a cualquier servidor, sin usar ningún comando
y sin aparecer en ninguna capability.

**Cómo comprobarlo** — Abre las herramientas, ejecuta una petición a un
dominio externo desde la consola. Sale.

**Qué hacer** — Política estricta y relajar con el procedimiento del
nivel 31.1. Media hora.

**Si no se arregla** — El modelo de permisos protege el puente mientras la
red queda abierta. Es la vía que ningún otro mecanismo cubre.
