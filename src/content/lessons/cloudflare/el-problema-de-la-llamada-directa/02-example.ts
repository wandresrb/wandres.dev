import OpenAI from "openai";

// antes: el SDK habla directamente con el proveedor
// ahora: la misma llamada atraviesa tu gateway
const cliente = new OpenAI({
  apiKey: env.CF_AIG_TOKEN,
  baseURL: `https://gateway.ai.cloudflare.com/v1/${env.CF_ACCOUNT_ID}/mi-gateway/openai`,
});

const respuesta = await cliente.chat.completions.create({
  model: "gpt-5.2-mini",
  messages: [{ role: "user", content: "Resume este texto" }],
});
