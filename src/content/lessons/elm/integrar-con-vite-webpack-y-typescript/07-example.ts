declare module "*.elm" {
  export namespace Elm {
    namespace Main {
      type Banderas = {
        apiUrl: string;
        usuario: string | null;
      };
      type App = {
        ports: {
          guardarEstado: { subscribe: (cb: (dato: string) => void) => void };
          recibirNotificacion: { send: (dato: unknown) => void };
        };
      };
      function init(opciones: { node: HTMLElement; flags: Banderas }): App;
    }
  }
}
