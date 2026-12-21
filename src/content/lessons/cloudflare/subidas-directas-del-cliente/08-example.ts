const destino = await fetch(
  `https://api.cloudflare.com/client/v4/accounts/${env.CUENTA}/stream?direct_user=true`,
  {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.TOKEN}`,
      "Tus-Resumable": "1.0.0",
      "Upload-Length": request.headers.get("Upload-Length")!,
      "Upload-Metadata": request.headers.get("Upload-Metadata")!,
    },
  },
);

return new Response(null, {
  headers: {
    Location: destino.headers.get("Location")!,
    "Access-Control-Expose-Headers": "Location",
    "Access-Control-Allow-Origin": "https://mi-app.ejemplo.com",
  },
});
