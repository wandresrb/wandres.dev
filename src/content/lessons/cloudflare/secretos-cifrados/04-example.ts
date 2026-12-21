export default {
  async fetch(request, env) {
    // identico a leer una var: el codigo no sabe que esta cifrada
    const token = env.STRIPE_KEY;
    return fetch("https://api.stripe.com/v1/charges", {
      method: "POST",
      headers: { authorization: `Bearer ${token}` },
    });
  },
} satisfies ExportedHandler<Env>;
