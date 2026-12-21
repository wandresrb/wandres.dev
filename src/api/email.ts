export interface EmailBinding {
  send(message: {
    to: string;
    from: { email: string; name: string };
    subject: string;
    html: string;
    text: string;
  }): Promise<unknown>;
}

const escapeHtml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

export function magicLinkMessage(to: string, url: string, minutes: number) {
  const text = [
    "Hola:",
    "",
    "Usa este enlace para iniciar sesión en wandres.dev:",
    url,
    "",
    `El enlace vence en ${minutes} minutos y sirve una sola vez.`,
    "Si no lo pediste, ignora este correo; nadie puede entrar sin él.",
  ].join("\n");
  const href = escapeHtml(url);
  const html = `<p>Hola:</p>
<p>Usa este enlace para iniciar sesión en wandres.dev:</p>
<p><a href="${href}">Iniciar sesión</a></p>
<p>El enlace vence en ${minutes} minutos y sirve una sola vez.</p>
<p>Si no lo pediste, ignora este correo; nadie puede entrar sin él.</p>`;
  return { to, subject: "Tu enlace para entrar a wandres.dev", html, text };
}
