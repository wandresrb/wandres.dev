# Turnstile del login por email (apps/web/src/api/auth.ts, plugin captcha). Solo wandres.dev: el dominio
# wandresrb.workers.dev se quitó de este widget (las previews tienen el suyo, abajo). La clave pública va
# al build de la web como PUBLIC_TURNSTILE_SITE_KEY y el secreto al Worker wandres-dev como
# TURNSTILE_SECRET_KEY (README.md, «Lo que no maneja OpenTofu»).
resource "cloudflare_turnstile_widget" "sign_in" {
  account_id = var.account_id
  name       = "wandres sign-in"
  mode       = "managed"
  region     = "world"
  domains    = ["wandres.dev"]
}

# El de las previews de cada rama (<rama>-wandres-dev.wandresrb.workers.dev): clave y secreto
# propios, para no compartir los de producción. Su clave pública va a PUBLIC_TURNSTILE_SITE_KEY
# de los triggers de preview y su secreto a la base-config de previews de wandres-dev.
# Se creó a mano en Cloudflare antes que aquí: el import lo adopta en vez de crear otro.
resource "cloudflare_turnstile_widget" "sign_in_preview" {
  account_id = var.account_id
  name       = "wandres sign-in preview"
  mode       = "managed"
  region     = "world"
  domains    = ["wandresrb.workers.dev"]
}

import {
  to = cloudflare_turnstile_widget.sign_in
  id = "${var.account_id}/0x4AAAAAAFTmUe5mT_WOD4Du"
}

import {
  to = cloudflare_turnstile_widget.sign_in_preview
  id = "${var.account_id}/0x4AAAAAAGCoujHIsCLpyMvJ"
}
