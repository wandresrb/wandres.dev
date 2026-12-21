function FilaDePost({ post }: { post: Post }) {
  const prefetch = usePrefetch("obtenerPost");
  const adelantar = () => prefetch(post.id, { ifOlderThan: 60 });

  return (
    <li onMouseEnter={adelantar} onFocus={adelantar}>
      <a href={`/posts/${post.id}`}>{post.titulo}</a>
    </li>
  );
}
