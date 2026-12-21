import { hydrate } from "solid-js/web";

// El servidor sirvio el HTML; el cliente lo adopta sin recrearlo.
hydrate(() => <App />, document.getElementById("root")!);
