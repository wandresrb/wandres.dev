export default {
  async fetch(): Promise<Response> {
    const upstream = await fetch("https://ejemplo.com/grande.txt");
    const { readable, writable } = new TransformStream();
    upstream.body?.pipeTo(writable);
    return new Response(readable, { headers: { "content-type": "text/plain" } });
  },
};
