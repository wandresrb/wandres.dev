# Email Routing: hola@wandres.dev llega a la bandeja del autor. Los registros MX y SPF de la zona
# los mantiene Email Routing; el envío (Email Service, binding EMAIL de la API) se verifica en el
# panel (README.md, «Lo que no maneja OpenTofu»).
resource "cloudflare_email_routing_rule" "hola" {
  zone_id  = var.zone_id
  name     = "hola"
  enabled  = true
  priority = 0

  matchers = [{
    type  = "literal"
    field = "to"
    value = "hola@wandres.dev"
  }]

  actions = [{
    type  = "forward"
    value = [var.hola_forward_to]
  }]
}

import {
  to = cloudflare_email_routing_rule.hola
  id = "${var.zone_id}/53ebcfef48424782b4c1db69c52bbd5e"
}
