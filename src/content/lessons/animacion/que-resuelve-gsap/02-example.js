// Secuenciacion nativa: los retardos son aritmetica que mantienes tu.
const t = { titulo: 0.6, sub: 0.4, cta: 0.5 };
tituloEl.animate(kfTitulo, { duration: t.titulo * 1000, fill: 'both' });
subEl.animate(kfSub,   { duration: t.sub * 1000, delay: (t.titulo - 0.2) * 1000, fill: 'both' });
ctaEl.animate(kfCta,   { duration: t.cta * 1000, delay: (t.titulo - 0.2 + t.sub - 0.15) * 1000, fill: 'both' });
