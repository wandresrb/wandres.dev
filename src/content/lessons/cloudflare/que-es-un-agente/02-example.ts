import { generateText, stepCountIs } from "ai";

const resultado = await generateText({
  model,
  system: "Eres un asistente de soporte. Usa las herramientas antes de afirmar nada.",
  messages: historial,
  tools: herramientas,
  stopWhen: stepCountIs(8),
});
