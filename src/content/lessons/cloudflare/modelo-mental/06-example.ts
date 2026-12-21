export default {
  async fetch(request, env, ctx) {
    const previo = Number((await env.CONTADOR.get("total")) ?? "0");
    const total = previo + 1;
    await env.CONTADOR.put("total", String(total));
    return new Response(`total fiable: ${total}`);
  },
};
