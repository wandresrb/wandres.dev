const salida = new Response(cuerpo, respuestaBase);
salida.headers.set("x-colo", String(request.cf?.colo ?? "desconocido"));
salida.headers.set("x-cache-worker", acierto ? "HIT" : "MISS");
salida.headers.set("x-upstream", respuestaBase.headers.get("cf-cache-status") ?? "n/a");
