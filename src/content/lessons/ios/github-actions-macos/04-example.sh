xcrun simctl shutdown all || true
xcrun simctl boot 'iPhone 17'
xcrun simctl bootstatus 'iPhone 17' -b
defaults write com.apple.iphonesimulator SlowMotionAnimations -bool NO
