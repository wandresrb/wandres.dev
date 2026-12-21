// import estatico: Editor viaja en el MISMO chunk que su importador
import { Editor } from "./editor.ts";

// import() dinamico: Editor se separa en su PROPIO chunk, cargado al invocar
const { Editor } = await import("./editor.ts");
