const bytes = "<h1>Hola</h1>";
// Se ve el texto crudo, etiquetas incluidas:
new Response(bytes, { headers: { "Content-Type": "text/plain" } });
// El navegador lo renderiza como HTML:
new Response(bytes, { headers: { "Content-Type": "text/html; charset=utf-8" } });
