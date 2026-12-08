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
  environments = toset(["prod"])
}
