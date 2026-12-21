// codigo de CLIENTE (se descarga al navegador): FUGA
const STRIPE_KEY = "sk_live_51H..."; // horneado en el bundle publico
await fetch("https://api.stripe.com/v1/charges", {
  method: "POST",
  headers: { authorization: `Bearer ${STRIPE_KEY}` },
});
