await fetch(`https://api.cloudflare.com/client/v4/zones/${env.ZONE_ID}/purge_cache`, {
  method: "POST",
  headers: {
    authorization: `Bearer ${env.CF_API_TOKEN}`,
    "content-type": "application/json",
  },
  body: JSON.stringify({ tags: ["producto-8412"] }),
});
