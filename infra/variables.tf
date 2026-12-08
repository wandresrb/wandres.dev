variable "account_id" {
  description = "Cuenta de Cloudflare de wandres.dev."
  type        = string
  default     = "147d77d66449aabf730ed0ce9b672b69"
}

variable "zone_id" {
  description = "Zona wandres.dev."
  type        = string
  default     = "84aeeb7f02e0a665db64b8f836090f54"
}

variable "state_passphrase" {
  description = "Cifra el estado y los planes (TF_VAR_state_passphrase). Al menos 16 caracteres."
  type        = string
  sensitive   = true
}

variable "hola_forward_to" {
  description = "Bandeja a la que Email Routing reenvía hola@wandres.dev (dirección ya verificada en la cuenta)."
  type        = string
  default     = "wandresrb@proton.me"
}

variable "alert_email" {
  description = "Correo que recibe las alertas de monitoreo (notificaciones de Cloudflare). Debe ser el de la cuenta."
  type        = string
  default     = "wandresrb@proton.me"
}

variable "health_checks_enabled" {
  description = "Crea los health checks y su alerta. Health Checks pide plan Pro o superior en la zona wandres.dev."
  type        = bool
  default     = false
}
