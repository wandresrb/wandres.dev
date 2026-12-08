# OpenTofu crea y guarda los recursos de Cloudflare que existen una vez por entorno (ADR-0013).
# wrangler despliega el código (Workers, rutas, Durable Objects, migraciones de D1 y secretos)
# y referencia estos recursos por nombre e id en apps/web/wrangler.toml.
terraform {
  required_version = ">= 1.10, < 2.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.28.1"
    }
  }

  # Estado en R2 (API compatible con S3), cifrado por OpenTofu antes de subirlo. Desde 2026-12-08 es
  # `estado-2026-12-08.tfstate`: no se encontró la passphrase de `estado.tfstate` ni la de `terraform.tfstate`,
  # y esos archivos quedan sin uso. Los recursos se adoptan de nuevo con los bloques `import`.
  # Credenciales: AWS_ACCESS_KEY_ID y AWS_SECRET_ACCESS_KEY de un token de R2 con acceso
  # solo a este bucket. El bucket se crea a mano una vez (README.md, «Arranque»).
  backend "s3" {
    bucket                      = "wandres-tofu-state"
    key                         = "wandres.dev/estado-2026-12-08.tfstate"
    region                      = "auto"
    endpoints                   = { s3 = "https://147d77d66449aabf730ed0ce9b672b69.r2.cloudflarestorage.com" }
    use_path_style              = true
    use_lockfile                = true
    skip_credentials_validation = true
    skip_region_validation      = true
    skip_requesting_account_id  = true
    skip_metadata_api_check     = true
    skip_s3_checksum            = true
  }

  encryption {
    key_provider "pbkdf2" "state" {
      passphrase = var.state_passphrase
    }
    method "aes_gcm" "state" {
      keys = key_provider.pbkdf2.state
    }
    state {
      method   = method.aes_gcm.state
      enforced = true
    }
    plan {
      method   = method.aes_gcm.state
      enforced = true
    }
  }
}

# CLOUDFLARE_API_TOKEN en el entorno (README.md, «Token»).
provider "cloudflare" {}
