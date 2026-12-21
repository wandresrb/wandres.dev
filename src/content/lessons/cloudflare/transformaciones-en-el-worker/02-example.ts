export default {
  async fetch(request: Request): Promise<Response> {
    const original = "https://origen.ejemplo.com/fotos/a-142.jpg";
    return fetch(original, {
      cf: {
        image: { fit: "scale-down", width: 800, height: 600, quality: 82 },
      },
    });
  },
};
