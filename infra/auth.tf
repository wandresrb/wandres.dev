# Turnstile del login por email (apps/web/src/api/auth.ts, plugin captcha). Solo wandres.dev. La clave pública va
# al build de la web como PUBLIC_TURNSTILE_SITE_KEY y el secreto al Worker wandres-dev como
# TURNSTILE_SECRET_KEY (README.md, «Lo que no maneja OpenTofu»).
resource "cloudflare_turnstile_widget" "sign_in" {
  account_id = var.account_id
  name       = "wandres sign-in"
  mode       = "managed"
  region     = "world"
  domains    = ["wandres.dev"]
}

import {
  to = cloudflare_turnstile_widget.sign_in
  id = "${var.account_id}/0x4AAAAAAFTmUe5mT_WOD4Du"
}
