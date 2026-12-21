# fastlane/Fastfile
platform :ios do
  desc "Preparar la firma en un agente efimero"
  lane :preparar_firma do
    setup_ci(force: true)

    app_store_connect_api_key(
      key_id: ENV["ASC_KEY_ID"],
      issuer_id: ENV["ASC_ISSUER_ID"],
      key_content: ENV["ASC_KEY_CONTENT"],
      is_key_content_base64: true,
      in_house: false
    )

    match(type: "appstore", readonly: true)
  end
end
