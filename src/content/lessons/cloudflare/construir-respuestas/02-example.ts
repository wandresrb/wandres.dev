const headers = new Headers();
headers.set("Content-Type", "text/html; charset=utf-8");
headers.append("Set-Cookie", "sesion=abc; HttpOnly; Secure");
headers.set("Cache-Control", "public, max-age=3600");
return new Response(cuerpoHtml, { status: 200, headers });
