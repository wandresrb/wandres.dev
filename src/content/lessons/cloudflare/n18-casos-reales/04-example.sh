# Copia incremental de un directorio al bucket, via API S3 de R2.
rclone copy ./datos r2:mi-bucket/backups/2026-07-30 --transfers=8
