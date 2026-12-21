import { render } from "solid-js/web";

const dispose = render(() => <App />, document.getElementById("root")!);
// dispose() desmonta la aplicacion entera cuando quieras.
