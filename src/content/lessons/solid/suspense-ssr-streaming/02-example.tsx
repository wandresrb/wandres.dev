import { renderToStream } from "solid-js/web";

const { pipe } = renderToStream(() => <App />);
pipe(respuesta); // manda el shell de inmediato y va cosiendo los huecos al resolver
