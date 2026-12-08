# Web Analytics con auto-install: Cloudflare inyecta el beacon (sin cookies) en el HTML que sirve
# wandres.dev. Las previews (workers.dev) no se miden.
resource "cloudflare_web_analytics_site" "site" {
  account_id   = var.account_id
  zone_tag     = var.zone_id
  auto_install = true
}

import {
  to = cloudflare_web_analytics_site.site
  id = "${var.account_id}/6a3e2292a9e44b01b6c9b2b4550c8da8"
}
