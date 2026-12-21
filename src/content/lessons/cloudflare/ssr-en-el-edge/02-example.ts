// el render devuelve un stream; el runtime envia bytes segun se producen
const stream = await renderToReadableStream(<App />);
return new Response(stream, {
  headers: { "Content-Type": "text/html" },
});
