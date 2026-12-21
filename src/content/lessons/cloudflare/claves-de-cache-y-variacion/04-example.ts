const IRRELEVANTES = ["utm_source", "utm_medium", "utm_campaign", "fbclid", "_t"];

function normalizar(url: URL): URL {
  for (const p of IRRELEVANTES) url.searchParams.delete(p);
  url.searchParams.sort();
  url.hash = "";
  return url;
}
