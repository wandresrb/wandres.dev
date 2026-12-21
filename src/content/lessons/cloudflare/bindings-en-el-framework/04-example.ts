export async function load({ platform }) {
  const { results } = await platform.env.DB.prepare("SELECT * FROM posts").all();
  const cache = await platform.env.KV.get("home");
  return { posts: results, cache };
}
