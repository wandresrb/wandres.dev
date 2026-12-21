// el identificador de usuario viaja como metadato y habilita limites por persona
const respuesta = await fetch(GATEWAY_URL, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${env.CF_API_TOKEN}`,
    "Content-Type": "application/json",
    "cf-aig-metadata": JSON.stringify({ userId: usuario.id, plan: usuario.plan }),
  },
  body: JSON.stringify({ model: "openai/gpt-4.1-mini", messages }),
});
