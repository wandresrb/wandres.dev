kotlin {
    js {
        browser {
            commonWebpackConfig {
                outputFileName = "app.js"
            }
            testTask {
                useKarma { useChromeHeadless() }
            }
        }
    }
}
