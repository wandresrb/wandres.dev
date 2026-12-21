// misma llamada, mismo SDK: solo cambia la cadena del modelo
const cliente = new OpenAI({
  apiKey: env.CF_API_TOKEN,
  baseURL: `https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/ai/v1`,
});

const barato = await cliente.chat.completions.create({
  model: "workers-ai/@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  messages,
});

const potente = await cliente.chat.completions.create({
  model: "anthropic/claude-4-5-sonnet",
  messages,
});
