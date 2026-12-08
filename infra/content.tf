removed {
  from = cloudflare_d1_database.content

  lifecycle {
    destroy = false
  }
}
