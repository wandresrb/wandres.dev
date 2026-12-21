import { renderToString, renderToStringAsync, renderToStream } from "solid-js/web";

// 1) Sincrona: rapidisima, pero NO espera datos asincronos.
const html = renderToString(() => <App />);

// 2) Asincrona: espera a que todo Suspense resuelva, luego emite de una vez.
const htmlCompleto = await renderToStringAsync(() => <App />);

// 3) Streaming: emite el shell ya y transmite cada boundary segun resuelve.
renderToStream(() => <App />).pipe(respuesta);
