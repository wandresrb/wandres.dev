# no interactivo: nombre, framework y lenguaje de una sola vez
npm create cloudflare@latest -- mi-app --framework=astro --lang=ts

# un Worker mínimo en TypeScript, sin desplegar al terminar
npm create cloudflare@latest -- mi-worker --type=hello-world --deploy=false

# arrancar desde un repositorio de GitHub como plantilla
npm create cloudflare@latest -- mi-app --template=cloudflare/templates/worker-typescript
