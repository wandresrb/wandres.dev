// ERROR: el estado de un editor como singleton de modulo
import { createStore } from "solid-js/store";

const [editor, setEditor] = createStore({ texto: "", cursor: 0 });
export { editor, setEditor };
