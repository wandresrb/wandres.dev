curl "https://api.cloudflare.com/client/v4/accounts/TU_ACCOUNT_ID/analytics_engine/sql" \
  -H "Authorization: Bearer TU_TOKEN" \
  -d "SELECT blob1 AS pais, SUM(_sample_interval) AS peticiones
      FROM metricas_app
      WHERE timestamp > NOW() - INTERVAL '1' DAY
      GROUP BY pais ORDER BY peticiones DESC"
