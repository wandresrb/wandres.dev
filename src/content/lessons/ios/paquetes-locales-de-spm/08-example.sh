swift package show-dependencies --format tree
swift package describe --type json | grep -A3 '"name"'
