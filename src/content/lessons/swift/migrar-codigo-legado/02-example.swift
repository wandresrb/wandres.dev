// Package.swift
.target(
    name: "Nucleo",
    swiftSettings: [
        .enableUpcomingFeature("StrictConcurrency"),
        .enableUpcomingFeature("GlobalConcurrency"),
        .enableUpcomingFeature("RegionBasedIsolation"),
        .swiftLanguageMode(.v6)
    ]
)
