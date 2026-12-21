interface PostRemoto {
  post_id: number;
  post_title: string;
  created_at: string;
  author: { author_id: number; author_name: string };
}

interface Post { id: string; titulo: string; creadoEn: number; autorId: string; autorNombre: string }

const aPost = (r: PostRemoto): Post => ({
  id: String(r.post_id),
  titulo: r.post_title,
  creadoEn: Date.parse(r.created_at),
  autorId: String(r.author.author_id),
  autorNombre: r.author.author_name,
});
