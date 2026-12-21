# fastlane/Fastfile
default_platform(:android)

platform :android do
  desc "Compilar y subir a la pista interna sin enviar a revision"
  lane :interna do
    gradle(task: "bundle", build_type: "Release")
    upload_to_play_store(
      track: "internal",
      release_status: "draft",
      changes_not_sent_for_review: true,
      skip_upload_apk: true,
      skip_upload_metadata: true,
      skip_upload_images: true,
      skip_upload_screenshots: true
    )
  end

  desc "Promover lo ya subido a la pista cerrada con despliegue parcial"
  lane :promover do
    upload_to_play_store(
      track: "internal",
      track_promote_to: "beta",
      rollout: "0.1",
      skip_upload_aab: true
    )
  end
end
