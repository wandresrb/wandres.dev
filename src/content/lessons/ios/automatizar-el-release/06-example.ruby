platform :ios do
  desc "Entrega completa a TestFlight desde una etiqueta"
  lane :entregar do
    ensure_git_status_clean
    version = last_git_tag.delete_prefix("v")
    UI.user_error!("Faltan las notas publicas") unless File.exist?("../NOTAS.md")

    setup_ci(force: true)
    app_store_connect_api_key(
      key_id: ENV["ASC_KEY_ID"],
      issuer_id: ENV["ASC_ISSUER_ID"],
      key_content: ENV["ASC_KEY_CONTENT"],
      is_key_content_base64: true
    )
    match(type: "appstore", readonly: true)

    build = latest_testflight_build_number(version: version, initial_build_number: 0) + 1
    increment_version_number(version_number: version)
    increment_build_number(build_number: build)

    build_app(scheme: "MiApp", configuration: "Release",
              export_method: "app-store", output_directory: "build")

    upload_to_testflight(
      distribute_external: false,
      changelog: File.read("../notas.txt"),
      skip_waiting_for_build_processing: true
    )

    add_git_tag(tag: "build/#{version}/#{build}")
    push_git_tags
  end
end
