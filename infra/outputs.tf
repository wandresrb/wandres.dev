output "d1_database_ids" {
  description = "database_id de cada entorno, el mismo que apps/web/wrangler.toml."
  value       = { for env, db in cloudflare_d1_database.api : env => db.id }
}

output "turnstile_site_key" {
  description = "PUBLIC_TURNSTILE_SITE_KEY del build de la web."
  value       = cloudflare_turnstile_widget.sign_in.sitekey
}

output "turnstile_preview_site_key" {
  description = "PUBLIC_TURNSTILE_SITE_KEY de los builds de preview."
  value       = cloudflare_turnstile_widget.sign_in_preview.sitekey
}
