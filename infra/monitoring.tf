# Monitoreo de los SLOs de la spec 0005 (§3 y §13). El diseño completo está en la issue 28 de este
# proyecto: aquí solo va lo que Cloudflare ofrece como recurso. Empieza por staging; producción se
# agrega con otra clave en local.monitored_services cuando staging lleve un mes sin falsas alarmas.
#
# Lo que no está aquí y por qué:
# - Workers no tiene alertas de tasa de error ni de latencia (las «Advanced Error Rate» son de
#   Enterprise). La tasa de error y el p95 de la API se calculan con Analytics
#   Engine y un job programado que avisa por correo (issue 28, «Alertas de presupuesto»).
# - D1 Time Travel viene activo en todas las bases y no tiene configuración.

locals {
  # Un health check por servicio y entorno. `path` debe responder sin sesión y sin efectos.
  monitored_services = {
    "staging-web" = {
      address     = "main-wandres-dev.wandresrb.workers.dev"
      path        = "/"
      codes       = ["2xx"]
      description = "Staging: la web (wandres-dev) sirve la portada."
    }
    # Hasta que la API tenga /api/health (con una lectura de D1), se usa la ruta pública más barata.
    "staging-api" = {
      address     = "main-wandres-dev.wandresrb.workers.dev"
      path        = "/api/auth/.well-known/openid-configuration"
      codes       = ["2xx"]
      description = "Staging: la API (wandres-dev) publica su configuración de OpenID."
    }
  }
}

# Health Checks pide plan Pro o superior en la zona (var.health_checks_enabled).
resource "cloudflare_healthcheck" "service" {
  for_each = var.health_checks_enabled ? local.monitored_services : {}

  zone_id     = var.zone_id
  name        = each.key
  description = each.value.description
  address     = each.value.address
  type        = "HTTPS"

  # Cada minuto desde tres regiones. La alerta salta cuando la mayoría cambia de estado, y cada región
  # pide dos fallos seguidos: un corte real avisa en unos 2-3 minutos.
  check_regions         = ["SSAM", "ENAM", "WEU"]
  interval              = 60
  timeout               = 5
  retries               = 2
  consecutive_fails     = 2
  consecutive_successes = 2

  http_config = {
    method           = "GET"
    path             = each.value.path
    expected_codes   = each.value.codes
    follow_redirects = false
    allow_insecure   = false
    header = {
      Host = [each.value.address]
    }
  }
}

resource "cloudflare_notification_policy" "health_checks" {
  count = var.health_checks_enabled ? 1 : 0

  account_id  = var.account_id
  name        = "wandres: health checks de staging"
  description = "Un servicio de staging deja de responder o se recupera (issue 28)."
  alert_type  = "health_check_status_notification"
  enabled     = true

  filters = {
    health_check_id = [for check in cloudflare_healthcheck.service : check.id]
    status          = ["Unhealthy", "Healthy"]
  }

  mechanisms = {
    email = [{ id = var.alert_email }]
  }
}

# Incidentes de Cloudflare: separan un error de plataforma de un error nuestro al contar el presupuesto
# del mes. Está en todos los planes.
resource "cloudflare_notification_policy" "cloudflare_incidents" {
  account_id  = var.account_id
  name        = "wandres: incidentes de Cloudflare"
  description = "Incidentes mayores o críticos en la página de estado de Cloudflare (issue 28)."
  alert_type  = "incident_alert"
  enabled     = true

  filters = {
    incident_impact = ["INCIDENT_IMPACT_MAJOR", "INCIDENT_IMPACT_CRITICAL"]
  }

  mechanisms = {
    email = [{ id = var.alert_email }]
  }
}
