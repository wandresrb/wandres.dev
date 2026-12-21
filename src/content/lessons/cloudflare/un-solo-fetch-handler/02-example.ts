export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext) {
    // aqui vive, comprimido, TODO el framework:
    // 1. casa la URL con una ruta
    // 2. ejecuta loaders o carga de datos
    // 3. renderiza el componente a HTML
    // 4. devuelve la Response
    return await frameworkDispatch(request, env, ctx);
  },
};
