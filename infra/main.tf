data "cloudflare_zone" "site" {
  zone_id = var.zone_id

  lifecycle {
    postcondition {
      condition     = self.name == "wandres.dev"
      error_message = "zone_id tiene que ser la zona wandres.dev."
    }
  }
}

locals {
  # prod: la rama main. preview: compartido por las previews de todas las ramas.
  environments = toset(["prod", "preview"])
}
