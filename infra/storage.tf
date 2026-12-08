# D1 y R2 del Worker de wandres.dev (apps/web/wrangler.toml). Sus ids se copian a wrangler.toml; `tofu output`
# los muestra. prevent_destroy: borrar una base o un bucket exige quitarlo de aquí a propósito.

locals {
  # Bases que ya existían cuando OpenTofu tomó la infraestructura (2026-10-12): se importan.
  existing_d1 = {
    prod    = "ef9dbf7d-0599-44bb-b9a3-61fba531c89f"
    preview = "53dbf28a-db49-466f-b5d2-52014f2729b5"
  }
}

resource "cloudflare_d1_database" "api" {
  for_each   = local.environments
  account_id = var.account_id
  name       = "wandres-${each.key}"
  # Como están hoy: sin réplicas de lectura.
  read_replication = {
    mode = "disabled"
  }

  lifecycle {
    prevent_destroy = true
  }
}

import {
  for_each = local.existing_d1
  to       = cloudflare_d1_database.api[each.key]
  id       = "${var.account_id}/${each.value}"
}

removed {
  from = cloudflare_r2_bucket.api

  lifecycle {
    destroy = false
  }
}

# Caché de dependencias compiladas del CI (sccache): la llena el CI y los Macs solo la leen. Venía de
# infra/r2.sh; ningún workflow la usa todavía.
resource "cloudflare_r2_bucket" "buildcache" {
  for_each   = local.environments
  account_id = var.account_id
  name       = "wandres-buildcache-${each.key}"

  lifecycle {
    prevent_destroy = true
  }
}

import {
  for_each = local.environments
  to       = cloudflare_r2_bucket.buildcache[each.key]
  id       = "${var.account_id}/wandres-buildcache-${each.key}/default"
}

# El bucket del estado de OpenTofu: se crea a mano en el arranque y desde entonces lo cuida esto.
resource "cloudflare_r2_bucket" "tofu_state" {
  account_id = var.account_id
  name       = "wandres-tofu-state"

  lifecycle {
    prevent_destroy = true
  }
}

import {
  to = cloudflare_r2_bucket.tofu_state
  id = "${var.account_id}/wandres-tofu-state/default"
}
