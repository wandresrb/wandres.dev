// esperar el módulo bajo demanda
const { render } = await import("./editor.ts");
render();

// o encadenando la promesa
import("./editor.ts").then((m) => m.render());
