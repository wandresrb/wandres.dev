export async function loader({ context }: LoaderFunctionArgs) {
  const { env } = context.cloudflare;
  const { results } = await env.DB.prepare("SELECT * FROM posts").all();
  return { posts: results };
}
