declare module "solid-js" {
  namespace JSX {
    interface Directives {
      clickOutside: () => void;   // el tipo que espera use:clickOutside={...}
      tooltip: string;             // use:tooltip espera un string
    }
  }
}
